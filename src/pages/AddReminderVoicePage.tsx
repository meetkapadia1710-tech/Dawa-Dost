import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { FormField } from '../components/FormField';
import { Icon, type IconName } from '../components/Icon';
import { InfoAlert } from '../components/InfoAlert';
import { RepeatScheduleField } from '../components/RepeatScheduleField';
import { AppLayout } from '../components/layout/AppLayout';
import { useAppState } from '../context/AppStateContext';
import { usePwa } from '../context/PwaContext';
import { useTranslation } from '../i18n/useTranslation';
import {
  formatRepeatScheduleLabel,
  validateRepeatSelection,
} from '../lib/repeat';
import {
  classifySpeechError,
  extractSpeechTranscripts,
  getSpeechRecognitionConstructor,
  getSpeechRecognitionLang,
  getSpeechStartErrorCode,
  isLowSpeechConfidence,
  parseExplicitMealDoseSchedule,
  matchSpokenRepeatSchedule,
  parseExplicitSpokenDate,
  queryMicrophonePermission,
  type MicrophonePermissionStatus,
  type SpeechRecognitionInstance,
  type VoiceCaptureState,
} from '../lib/speech';
import {
  formatCurrentTime12Hour,
  formatDateKeyDisplay,
  getLocalTodayDateKey,
  isDateInPast,
  isDateTimeInPast,
  isValidDateKey,
  parseExplicitTimeTo24Hour,
  parseSpokenTimeTo24Hour,
} from '../lib/time';
import { ROUTES } from '../routes/screens';
import type {
  AppLanguage,
  DraftReminder,
  DraftReminderRepeat,
} from '../types/reminder';

type VoiceStepField =
  | 'medicineName'
  | 'doseText'
  | 'scheduledTimeText'
  | 'repeat'
  | 'scheduledDate';

type TextVoiceStepField = 'medicineName' | 'doseText' | 'scheduledTimeText';

const VOICE_STEP_FIELDS: readonly VoiceStepField[] = [
  'medicineName',
  'doseText',
  'scheduledTimeText',
  'repeat',
  'scheduledDate',
] as const;

const EMPTY_CAPTURED: Record<TextVoiceStepField, string> = {
  medicineName: '',
  doseText: '',
  scheduledTimeText: '',
};

export function AddReminderVoicePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    state,
    speechStatus,
    speakText,
    stopSpeaking,
    muteSpokenPrompts,
    unmuteSpokenPrompts,
    clearSpeechStatus,
    setLanguage,
    setSelectedInputMethod,
    setDraftReminder,
  } = useAppState();
  const { isOnline } = usePwa();
  const { t, language, isHindi } = useTranslation();

  const returnState = location.state as {
    fromReview?: boolean;
    fromMethod?: boolean;
    fromTyped?: boolean;
    freshAdd?: boolean;
    focusField?: VoiceStepField;
    draftReminder?: DraftReminder;
  } | null;
  const seedDraft = returnState?.freshAdd
    ? null
    : (returnState?.draftReminder ?? state.draftReminder);

  const initialStepIndex =
    returnState?.focusField && VOICE_STEP_FIELDS.includes(returnState.focusField)
      ? VOICE_STEP_FIELDS.indexOf(returnState.focusField)
      : 0;
  const initialFocusField = VOICE_STEP_FIELDS[initialStepIndex];
  const initialStepSeedText = seedDraft
    ? initialFocusField === 'medicineName'
      ? seedDraft.medicineName
      : initialFocusField === 'doseText'
        ? seedDraft.doseText
        : initialFocusField === 'scheduledTimeText'
          ? (seedDraft.scheduledTime24 ?? seedDraft.scheduledTimeText)
          : ''
    : '';
  const initialRepeatValid = Boolean(validateRepeatSelection(seedDraft?.repeat));
  const initialDateValid = Boolean(
    seedDraft?.scheduledDate && isValidDateKey(seedDraft.scheduledDate),
  );
  const hasSeededCurrentStep =
    initialFocusField === 'repeat'
      ? initialRepeatValid
      : initialFocusField === 'scheduledDate'
        ? initialDateValid
        : initialStepSeedText.trim().length > 0;
  const seedFromVoiceOrPrefilled = Boolean(
    seedDraft &&
      (hasSeededCurrentStep ||
        (seedDraft.sourceMethod === 'voice' && seedDraft.medicineName.trim())),
  );

  const voiceSteps = useMemo(
    () =>
      VOICE_STEP_FIELDS.map((field) => ({
        field,
        ...t.addVoice.steps[field],
      })),
    [t],
  );

  const [stepIndex, setStepIndex] = useState(initialStepIndex);
  const [captured, setCaptured] = useState<Record<TextVoiceStepField, string>>(
    () =>
      seedDraft
        ? {
            medicineName: seedDraft.medicineName,
            doseText: seedDraft.doseText,
            scheduledTimeText:
              seedDraft.scheduledTime24 ?? seedDraft.scheduledTimeText,
          }
        : EMPTY_CAPTURED,
  );
  const [capturedRepeat, setCapturedRepeat] = useState<
    DraftReminderRepeat | undefined
  >(() => seedDraft?.repeat);
  const [capturedDate, setCapturedDate] = useState<string>(() =>
    seedDraft?.scheduledDate && isValidDateKey(seedDraft.scheduledDate)
      ? seedDraft.scheduledDate.trim()
      : '',
  );
  const [dateSpokenMatched, setDateSpokenMatched] = useState<boolean>(
    () => initialDateValid,
  );
  const [dateValidationError, setDateValidationError] = useState<
    string | undefined
  >(undefined);
  const [repeatSpokenMatched, setRepeatSpokenMatched] = useState<boolean>(
    () => initialRepeatValid,
  );
  const [repeatValidationError, setRepeatValidationError] = useState<
    string | undefined
  >(undefined);
  const [hasConfirmedMicIntro, setHasConfirmedMicIntro] = useState(
    () => seedFromVoiceOrPrefilled,
  );
  const [micPermissionStatus, setMicPermissionStatus] =
    useState<MicrophonePermissionStatus>('unknown');
  const [captureState, setCaptureState] = useState<VoiceCaptureState>(() => {
    if (!getSpeechRecognitionConstructor()) return 'unsupported';
    if (hasSeededCurrentStep) return 'review';
    return 'permission-intro';
  });
  const [currentTranscript, setCurrentTranscript] = useState(
    () => initialStepSeedText,
  );
  const [rawRecognizedTranscript, setRawRecognizedTranscript] = useState(
    () => initialStepSeedText,
  );
  const [speechConfidence, setSpeechConfidence] = useState<number | null>(null);
  const [transcriptValidationError, setTranscriptValidationError] = useState<
    string | undefined
  >(undefined);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [errorCode, setErrorCode] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const intentionalStopRef = useRef(false);
  const receivedFinalRef = useRef(false);
  const transcriptInputRef = useRef<HTMLInputElement | null>(null);
  const timeInputRef = useRef<HTMLInputElement | null>(null);
  const dateInputRef = useRef<HTMLInputElement | null>(null);
  const firstRepeatRadioRef = useRef<HTMLInputElement | null>(null);
  const firstRepeatDayRef = useRef<HTMLInputElement | null>(null);

  const currentStep = voiceSteps[stepIndex] ?? voiceSteps[0];
  const currentStepPrompt =
    currentStep.field === 'scheduledDate'
      ? capturedRepeat?.type === 'daily' || capturedRepeat?.type === 'weekly'
        ? t.addVoice.steps.scheduledDate.promptRecurring
        : t.addVoice.steps.scheduledDate.promptOnce
      : currentStep.prompt;
  const stepFieldRef = useRef<VoiceStepField>(currentStep.field);
  stepFieldRef.current = currentStep.field;
  const speechLocale = getSpeechRecognitionLang(language);
  const spokenPromptsEnabled = state.preferences.spokenPromptsEnabled;
  const isPromptSpeaking = speechStatus === 'speaking';

  const handleTogglePromptSpeech = () => {
    if (!spokenPromptsEnabled) {
      stopSpeaking();
      return;
    }
    if (isPromptSpeaking) {
      stopSpeaking();
      return;
    }
    speakText(currentStepPrompt);
  };

  const cleanupRecognition = useCallback((abortActive = true) => {
    const rec = recognitionRef.current;
    if (!rec) return;
    rec.onstart = null;
    rec.onresult = null;
    rec.onerror = null;
    rec.onend = null;
    recognitionRef.current = null;
    if (abortActive) {
      intentionalStopRef.current = true;
      try {
        rec.abort();
      } catch {
        // Ignore abort errors if recognition already stopped.
      }
    }
  }, []);

  const syncMicPermission = useCallback(() => {
    let active = true;
    void queryMicrophonePermission().then((status) => {
      if (active) {
        setMicPermissionStatus(status);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    clearSpeechStatus();
    const cancelPermissionCheck = syncMicPermission();
    const handleVisibilityOrFocus = () => {
      syncMicPermission();
    };
    const handlePageHide = () => {
      cleanupRecognition(true);
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    window.addEventListener('pagehide', handlePageHide);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    return () => {
      cancelPermissionCheck();
      window.removeEventListener('focus', handleVisibilityOrFocus);
      window.removeEventListener('pagehide', handlePageHide);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      cleanupRecognition(true);
    };
  }, [cleanupRecognition, clearSpeechStatus, syncMicPermission]);

  const startListening = useCallback(() => {
    stopSpeaking();
    const SpeechCtor = getSpeechRecognitionConstructor();
    if (!SpeechCtor) {
      setCaptureState('unsupported');
      return;
    }

    cleanupRecognition(true);
    intentionalStopRef.current = false;
    receivedFinalRef.current = false;
    setCurrentTranscript('');
    setRawRecognizedTranscript('');
    setSpeechConfidence(null);
    setTranscriptValidationError(undefined);
    setInterimTranscript('');
    setErrorCode(null);

    try {
      const recognition = new SpeechCtor();
      recognition.lang = getSpeechRecognitionLang(language);
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setCaptureState('listening');
      };

      recognition.onresult = (event) => {
        const {
          finalTranscript,
          interimTranscript: interim,
          confidence,
        } = extractSpeechTranscripts(event.results);

        if (interim) {
          setInterimTranscript(interim);
        }

        if (finalTranscript.length > 0) {
          receivedFinalRef.current = true;
          cleanupRecognition(false);
          setInterimTranscript('');
          setRawRecognizedTranscript(finalTranscript);
          const spokenField = stepFieldRef.current;
          const structuredDose =
            spokenField === 'doseText'
              ? parseExplicitMealDoseSchedule(finalTranscript)
              : null;
          const spokenTime =
            spokenField === 'scheduledTimeText'
              ? parseSpokenTimeTo24Hour(finalTranscript)
              : '';
          setCurrentTranscript((structuredDose ?? spokenTime) || finalTranscript);
          setSpeechConfidence(confidence);
          setTranscriptValidationError(undefined);
          if (stepFieldRef.current === 'repeat') {
            const matched = matchSpokenRepeatSchedule(finalTranscript, language);
            setCapturedRepeat(matched ?? undefined);
            setRepeatSpokenMatched(Boolean(matched));
            setRepeatValidationError(undefined);
          } else if (stepFieldRef.current === 'scheduledDate') {
            const parsedDate = parseExplicitSpokenDate(finalTranscript, language);
            setCapturedDate(parsedDate ?? '');
            setDateSpokenMatched(Boolean(parsedDate));
            setDateValidationError(undefined);
          }
          setCaptureState('review');
          try {
            recognition.stop();
          } catch {
            // Ignore if already stopping.
          }
        }
      };

      recognition.onerror = (event) => {
        if (event.error === 'aborted' && intentionalStopRef.current) {
          return;
        }
        receivedFinalRef.current = false;
        const classified = classifySpeechError(event.error, language);
        setInterimTranscript('');
        setCurrentTranscript('');
        setRawRecognizedTranscript('');
        setSpeechConfidence(null);
        setTranscriptValidationError(undefined);
        setErrorCode(event.error);
        setCaptureState(classified.status);
        syncMicPermission();
      };

      recognition.onend = () => {
        if (recognitionRef.current === recognition) {
          recognitionRef.current = null;
        }
        if (intentionalStopRef.current || receivedFinalRef.current) {
          return;
        }
        setInterimTranscript('');
        setSpeechConfidence(null);
        setCaptureState((prev) => {
          if (
            prev === 'mic-denied' ||
            prev === 'no-speech' ||
            prev === 'recognition-error' ||
            prev === 'unsupported' ||
            prev === 'review' ||
            prev === 'permission-intro'
          ) {
            return prev;
          }
          setErrorCode('no-speech');
          return 'no-speech';
        });
      };

      recognitionRef.current = recognition;
      setCaptureState('listening');
      recognition.start();
    } catch (err) {
      const code = getSpeechStartErrorCode(err);
      const classified = classifySpeechError(code, language);
      setInterimTranscript('');
      setCurrentTranscript('');
      setRawRecognizedTranscript('');
      setSpeechConfidence(null);
      setErrorCode(code);
      setCaptureState(classified.status);
      syncMicPermission();
    }
  }, [cleanupRecognition, language, stopSpeaking, syncMicPermission]);

  const stopListening = useCallback(() => {
    cleanupRecognition(true);
    setInterimTranscript('');
    setErrorCode(null);
    setSpeechConfidence(null);
    setTranscriptValidationError(undefined);
    setCaptureState(hasConfirmedMicIntro ? 'ready' : 'permission-intro');
  }, [cleanupRecognition, hasConfirmedMicIntro]);

  useEffect(() => {
    if (captureState !== 'listening') return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        stopListening();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [captureState, stopListening]);

  const handleContinueWithVoice = () => {
    setHasConfirmedMicIntro(true);
    startListening();
  };

  const validateVoiceDateSelection = (rawDate: string): string | undefined => {
    const now = new Date();
    const trimmed = rawDate.trim();
    if (!trimmed) {
      return t.addType.dateMissingError;
    }
    if (!isValidDateKey(trimmed)) {
      return t.addType.dateInvalidError;
    }
    if (isDateInPast(trimmed, now)) {
      return t.addType.datePastError(
        formatDateKeyDisplay(getLocalTodayDateKey(now), language),
      );
    }
    const parsedTime = parseExplicitTimeTo24Hour(captured.scheduledTimeText);
    if (parsedTime && isDateTimeInPast(trimmed, parsedTime, now)) {
      return t.addType.timePastForDateError(formatCurrentTime12Hour(now));
    }
    return undefined;
  };

  const handleConfirmStep = () => {
    if (currentStep.field === 'repeat') {
      const validatedRepeat = validateRepeatSelection(capturedRepeat);
      if (!validatedRepeat) {
        if (capturedRepeat?.type === 'weekly') {
          setRepeatValidationError(t.repeat.missingDaysError);
          firstRepeatDayRef.current?.focus();
        } else {
          setRepeatValidationError(
            repeatSpokenMatched
              ? t.repeat.missingRepeatError
              : t.addVoice.repeatStep.selectPatternError,
          );
          firstRepeatRadioRef.current?.focus();
        }
        return;
      }

      cleanupRecognition(true);
      const nextIndex = stepIndex + 1;
      const nextStep = voiceSteps[nextIndex];
      const existingValidDate =
        isValidDateKey(capturedDate) && !validateVoiceDateSelection(capturedDate);
      setStepIndex(nextIndex);
      setCurrentTranscript('');
      setRawRecognizedTranscript('');
      setSpeechConfidence(null);
      setTranscriptValidationError(undefined);
      setInterimTranscript('');
      setErrorCode(null);
      setDateValidationError(undefined);
      setDateSpokenMatched(existingValidDate);
      setCaptureState(
        existingValidDate
          ? 'review'
          : !getSpeechRecognitionConstructor()
            ? 'unsupported'
            : hasConfirmedMicIntro
              ? 'ready'
              : 'permission-intro',
      );
      if (
        spokenPromptsEnabled &&
        getSpeechRecognitionConstructor() &&
        !existingValidDate &&
        nextStep.field === 'scheduledDate'
      ) {
        const nextPrompt =
          validatedRepeat.type === 'daily' || validatedRepeat.type === 'weekly'
            ? t.addVoice.steps.scheduledDate.promptRecurring
            : t.addVoice.steps.scheduledDate.promptOnce;
        speakText(nextPrompt);
      }
      return;
    }

    if (currentStep.field === 'scheduledDate') {
      const dateErr = validateVoiceDateSelection(capturedDate);
      if (dateErr) {
        setDateValidationError(dateErr);
        dateInputRef.current?.focus();
        return;
      }

      const validatedRepeat = validateRepeatSelection(capturedRepeat);
      if (!validatedRepeat) {
        setStepIndex(3);
        setCaptureState('review');
        setRepeatValidationError(t.repeat.missingRepeatError);
        return;
      }

      stopSpeaking();

      const completedDraft: DraftReminder = {
        medicineName: captured.medicineName,
        doseText: captured.doseText,
        scheduledDate: capturedDate.trim(),
        scheduledDateText: capturedDate.trim(),
        scheduledTimeText: captured.scheduledTimeText,
        repeat: validatedRepeat,
        sourceMethod: 'voice',
      };

      cleanupRecognition(true);
      setSelectedInputMethod('voice');
      setDraftReminder(completedDraft);
      navigate(`${ROUTES.addReview}?mode=voice`, {
        state: { draftReminder: completedDraft, inputMethod: 'voice' },
      });
      return;
    }

    let confirmedText = currentTranscript.trim();
    if (currentStep.field === 'scheduledTimeText') {
      confirmedText = parseSpokenTimeTo24Hour(confirmedText);
    }
    if (!confirmedText) {
      setTranscriptValidationError(t.addVoice.editTranscriptEmptyError);
      if (currentStep.field === 'scheduledTimeText') {
        timeInputRef.current?.focus();
      } else {
        transcriptInputRef.current?.focus();
      }
      return;
    }

    const updatedCaptured: Record<TextVoiceStepField, string> = {
      ...captured,
      [currentStep.field]: confirmedText,
    };
    setCaptured(updatedCaptured);

    cleanupRecognition(true);
    const nextIndex = stepIndex + 1;
    const nextStep = voiceSteps[nextIndex];
    setStepIndex(nextIndex);
    setInterimTranscript('');
    setErrorCode(null);
    setSpeechConfidence(null);
    setTranscriptValidationError(undefined);
    setRepeatValidationError(undefined);
    setDateValidationError(undefined);

    if (nextStep.field === 'repeat') {
      const existingValidRepeat = validateRepeatSelection(capturedRepeat);
      setCurrentTranscript('');
      setRawRecognizedTranscript('');
      setRepeatSpokenMatched(Boolean(existingValidRepeat));
      setCaptureState(
        existingValidRepeat
          ? 'review'
          : !getSpeechRecognitionConstructor()
            ? 'unsupported'
            : hasConfirmedMicIntro
              ? 'ready'
              : 'permission-intro',
      );
      if (
        spokenPromptsEnabled &&
        getSpeechRecognitionConstructor() &&
        !existingValidRepeat
      ) {
        speakText(nextStep.prompt);
      }
      return;
    }

    if (nextStep.field === 'scheduledDate') {
      const existingValidDate =
        isValidDateKey(capturedDate) && !validateVoiceDateSelection(capturedDate);
      setCurrentTranscript('');
      setRawRecognizedTranscript('');
      setDateSpokenMatched(existingValidDate);
      setCaptureState(existingValidDate ? 'review' : 'ready');
      return;
    }

    const existingNext = updatedCaptured[nextStep.field];
    setCurrentTranscript(existingNext);
    setRawRecognizedTranscript(existingNext);
    setCaptureState(
      !getSpeechRecognitionConstructor()
        ? 'unsupported'
        : existingNext
          ? 'review'
          : 'ready',
    );
    if (spokenPromptsEnabled && getSpeechRecognitionConstructor() && !existingNext) {
      speakText(nextStep.prompt);
    }
  };

  const handleOpenManualRepeatChoice = () => {
    cleanupRecognition(true);
    stopSpeaking();
    setCurrentTranscript('');
    setRawRecognizedTranscript('');
    setSpeechConfidence(null);
    setTranscriptValidationError(undefined);
    setInterimTranscript('');
    setErrorCode(null);
    setRepeatSpokenMatched(false);
    setRepeatValidationError(undefined);
    setCaptureState('review');
  };

  const handleRetryField = () => {
    if (currentStep.field === 'repeat') {
      setCapturedRepeat(undefined);
      setRepeatSpokenMatched(false);
      setRepeatValidationError(undefined);
    } else if (currentStep.field === 'scheduledDate') {
      setCapturedDate('');
      setDateSpokenMatched(false);
      setDateValidationError(undefined);
    } else {
      const textField = currentStep.field;
      setCaptured((prev) => ({
        ...prev,
        [textField]: '',
      }));
    }
    setCurrentTranscript('');
    setRawRecognizedTranscript('');
    setSpeechConfidence(null);
    setTranscriptValidationError(undefined);
    setInterimTranscript('');
    setErrorCode(null);
    startListening();
  };

  const buildDraftSnapshot = (
    methodOverride: 'voice' | 'type',
  ): DraftReminder => {
    const activeTranscriptVal =
      captureState === 'review' && currentTranscript.trim()
        ? currentTranscript
        : '';
    return {
      editingReminderId: seedDraft?.editingReminderId,
      medicineName:
        currentStep.field === 'medicineName'
          ? activeTranscriptVal || captured.medicineName
          : captured.medicineName,
      doseText:
        currentStep.field === 'doseText'
          ? activeTranscriptVal || captured.doseText
          : captured.doseText,
      scheduledDate: isValidDateKey(capturedDate)
        ? capturedDate.trim()
        : undefined,
      scheduledDateText:
        capturedDate.trim() ||
        (currentStep.field === 'scheduledDate' ? activeTranscriptVal : '') ||
        seedDraft?.scheduledDateText,
      scheduledTimeText:
        currentStep.field === 'scheduledTimeText'
          ? activeTranscriptVal || captured.scheduledTimeText
          : captured.scheduledTimeText,
      repeat: capturedRepeat,
      sourceMethod: methodOverride,
    };
  };

  const handleTypeInstead = () => {
    cleanupRecognition(true);
    stopSpeaking();
    const partialDraft = buildDraftSnapshot('type');
    setSelectedInputMethod('type');
    setDraftReminder(partialDraft);
    navigate(`${ROUTES.addType}?mode=voice-fallback`, {
      state: {
        draftReminder: partialDraft,
        inputMethod: 'type',
        fromVoice: true,
        focusField: currentStep.field,
      },
    });
  };

  const handleSelectSpeechLanguage = (nextLang: AppLanguage) => {
    stopSpeaking();
    if (captureState === 'listening') {
      cleanupRecognition(true);
      setInterimTranscript('');
      setCaptureState(
        !getSpeechRecognitionConstructor()
          ? 'unsupported'
          : hasConfirmedMicIntro
            ? 'ready'
            : 'permission-intro',
      );
    } else if (
      captureState === 'no-speech' ||
      captureState === 'recognition-error'
    ) {
      setErrorCode(null);
      setCaptureState(hasConfirmedMicIntro ? 'ready' : 'permission-intro');
    }
    if (nextLang !== language) {
      setLanguage(nextLang);
    }
  };

  const handleSwitchLanguage = () => {
    handleSelectSpeechLanguage(language === 'hi' ? 'en' : 'hi');
  };

  const handleCancel = () => {
    cleanupRecognition(true);
    stopSpeaking();
    setDraftReminder(null);
    navigate(ROUTES.today);
  };

  const isStepComplete = (field: VoiceStepField): boolean => {
    if (field === 'repeat') {
      return Boolean(validateRepeatSelection(capturedRepeat));
    }
    if (field === 'scheduledDate') {
      return Boolean(
        isValidDateKey(capturedDate) && !validateVoiceDateSelection(capturedDate),
      );
    }
    return Boolean(captured[field].trim());
  };

  const handleGoBackToField = (targetIndex: number) => {
    if (targetIndex < 0 || targetIndex >= voiceSteps.length) return;
    const targetStep = voiceSteps[targetIndex];
    const hasValue = isStepComplete(targetStep.field);
    if (targetIndex >= stepIndex && !hasValue) return;
    cleanupRecognition(true);
    setStepIndex(targetIndex);
    setInterimTranscript('');
    setErrorCode(null);
    setSpeechConfidence(null);
    setTranscriptValidationError(undefined);
    setRepeatValidationError(undefined);
    setDateValidationError(undefined);
    if (targetStep.field === 'repeat') {
      setCurrentTranscript('');
      setRawRecognizedTranscript('');
      setRepeatSpokenMatched(hasValue);
      setCaptureState(
        hasValue
          ? 'review'
          : !getSpeechRecognitionConstructor()
            ? 'unsupported'
            : hasConfirmedMicIntro
              ? 'ready'
              : 'permission-intro',
      );
      return;
    }

    if (targetStep.field === 'scheduledDate') {
      setCurrentTranscript('');
      setRawRecognizedTranscript('');
      setDateSpokenMatched(hasValue);
      setCaptureState(
        hasValue
          ? 'review'
          : !getSpeechRecognitionConstructor()
            ? 'unsupported'
            : hasConfirmedMicIntro
              ? 'ready'
              : 'permission-intro',
      );
      return;
    }

    const existingText = captured[targetStep.field];
    if (existingText) {
      setCurrentTranscript(existingText);
      setRawRecognizedTranscript(existingText);
      setCaptureState('review');
    } else {
      setCurrentTranscript('');
      setRawRecognizedTranscript('');
      setCaptureState(
        !getSpeechRecognitionConstructor()
          ? 'unsupported'
          : hasConfirmedMicIntro
            ? 'ready'
            : 'permission-intro',
      );
    }
  };

  const isErrorState =
    captureState === 'mic-denied' ||
    captureState === 'unsupported' ||
    captureState === 'no-speech' ||
    captureState === 'recognition-error';

  const errorIcon: IconName =
    captureState === 'mic-denied'
      ? 'micOff'
      : captureState === 'unsupported'
        ? 'devices'
        : 'hearingDisabled';

  const errorDetails =
    errorCode !== null ? classifySpeechError(errorCode, language) : null;
  const currentVoiceDraft = buildDraftSnapshot('voice');

  return (
    <AppLayout
      mode="flow"
      flowHeader={{
        backTo: ROUTES.addMethod,
        backLabel: t.common.back,
        backAriaLabel: t.addVoice.backToMethodAria,
        backState: { fromVoice: true, draftReminder: currentVoiceDraft },
        onBackClick: () => {
          cleanupRecognition(true);
          stopSpeaking();
          setDraftReminder(currentVoiceDraft);
        },
        stepCurrent: 2,
        stepTotal: 3,
      }}
    >
      {/* Guided 3-step voice progress + active speech language */}
      <section aria-label={t.addVoice.guidedAria} className="flex flex-col gap-sm min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-sm min-w-0">
          <span className="font-label text-label-md text-on-surface-variant min-w-0 [overflow-wrap:anywhere]">
            {t.addVoice.fieldOf(stepIndex + 1, voiceSteps.length)}{' '}
            <strong className="text-on-surface">{currentStep.shortLabel}</strong>
          </span>

          <div
            role="group"
            aria-label={t.addVoice.languageChooserLabel}
            className="inline-flex flex-wrap items-center gap-xs max-w-full"
          >
            <button
              type="button"
              aria-pressed={language === 'en'}
              onClick={() => handleSelectSpeechLanguage('en')}
              className={`inline-flex items-center gap-xs min-h-[44px] max-w-full px-md py-xs rounded-full border font-label text-label-sm transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary ${
                language === 'en'
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-container-low border-outline-variant text-on-surface hover:bg-surface-container'
              }`}
            >
              <Icon name="translate" className="w-4 h-4 shrink-0" />
              <span className="min-w-0 [overflow-wrap:anywhere]">{t.addVoice.englishOption}</span>
            </button>
            <button
              type="button"
              aria-pressed={language === 'hi'}
              onClick={() => handleSelectSpeechLanguage('hi')}
              className={`inline-flex items-center gap-xs min-h-[44px] max-w-full px-md py-xs rounded-full border font-label text-label-sm font-devanagari transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary ${
                language === 'hi'
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-container-low border-outline-variant text-on-surface hover:bg-surface-container'
              }`}
            >
              <Icon name="translate" className="w-4 h-4 shrink-0" />
              <span className="min-w-0 [overflow-wrap:anywhere]">{t.addVoice.hindiOption}</span>
            </button>
          </div>
        </div>

        <p className="font-body text-body-sm text-outline [overflow-wrap:anywhere]">
          {t.addVoice.browserSpeechNote}
        </p>

        {/* 5-step field chips (fluid grid avoids squeezed narrow columns on phones or zoomed screens) */}
        <ol className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.25rem),1fr))] gap-xs min-w-0" aria-label={t.addVoice.progressAria}>
          {voiceSteps.map((step, idx) => {
            const isCurrent = idx === stepIndex;
            const isDone = isStepComplete(step.field) && !isCurrent;
            return (
              <li key={step.field} className="min-w-0">
                <button
                  type="button"
                  disabled={!isDone}
                  aria-current={isCurrent ? 'step' : undefined}
                  onClick={() => handleGoBackToField(idx)}
                  className={`w-full min-h-[44px] h-full px-sm py-xs rounded-md font-label text-label-sm flex items-center justify-center gap-xs transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary ${
                    isCurrent
                      ? 'bg-primary-container text-on-primary-container border-2 border-primary'
                      : isDone
                        ? 'bg-success-container text-on-success-container border border-success/30 hover:opacity-90'
                        : 'bg-surface-container-low text-outline border border-outline-variant disabled:opacity-100'
                  }`}
                >
                  {isDone ? (
                    <Icon name="checkCircle" filled className="w-3.5 h-3.5 shrink-0" />
                  ) : null}
                  <span className="text-center leading-tight min-w-0 [overflow-wrap:anywhere]">
                    {idx + 1}. {step.shortLabel}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Previously captured values */}
        {stepIndex > 0 ? (
          <div className="bg-surface-container-low border border-outline-variant rounded-md px-md py-sm flex flex-wrap gap-x-lg gap-y-xs">
            {voiceSteps.slice(0, stepIndex).map((step) => {
              if (step.field === 'repeat') {
                const validRepeatVal = validateRepeatSelection(capturedRepeat);
                return validRepeatVal ? (
                  <span
                    key={step.field}
                    className="font-body text-body-sm text-on-surface-variant min-w-0 [overflow-wrap:anywhere]"
                  >
                    {step.shortLabel}:{' '}
                    <strong className="font-semibold text-on-surface">
                      {formatRepeatScheduleLabel(validRepeatVal, t)}
                    </strong>
                  </span>
                ) : null;
              }
              if (step.field === 'scheduledDate') return null;
              const val = captured[step.field];
              return val ? (
                <span
                  key={step.field}
                  className="font-body text-body-sm text-on-surface-variant min-w-0 [overflow-wrap:anywhere]"
                >
                  {step.shortLabel}:{' '}
                  <strong className="font-semibold text-on-surface">{val}</strong>
                </span>
              ) : null;
            })}
          </div>
        ) : null}
      </section>

      {/* Main Prompt + Capture Area */}
      <div className="flex-1 flex flex-col justify-center gap-lg sm:gap-xl my-sm min-w-0">
        {captureState === 'permission-intro' && (
          <section
            aria-labelledby="voice-permission-intro-heading"
            aria-label={t.addVoice.permissionIntro.sectionAria}
            className="w-full min-w-0 bg-surface-container-lowest border border-outline-variant rounded-lg p-md sm:p-xl flex flex-col gap-lg shadow-whisper"
          >
            <div className="flex items-start gap-md min-w-0">
              <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary-container text-on-primary-container shrink-0">
                <Icon name="mic" className="w-6 h-6" />
              </span>
              <div className="flex flex-col gap-xs min-w-0 flex-1">
                <span className="font-label text-label-sm uppercase tracking-wider text-primary [overflow-wrap:anywhere]">
                  {t.addVoice.permissionIntro.badge}
                </span>
                <h1
                  id="voice-permission-intro-heading"
                  className="font-headline text-headline-md sm:text-headline-lg text-on-surface [overflow-wrap:anywhere]"
                >
                  {t.addVoice.permissionIntro.heading}
                </h1>
              </div>
            </div>

            <p className="font-body text-body-md text-on-surface-variant min-w-0 [overflow-wrap:anywhere]">
              {t.addVoice.permissionIntro.micRuleBody}
            </p>

            <div className="bg-surface-container-low border border-outline-variant rounded-md p-md sm:p-lg flex flex-col gap-sm min-w-0">
              <h2 className="font-title text-title-sm text-on-surface [overflow-wrap:anywhere]">
                {t.addVoice.permissionIntro.processingHeading}
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
                {t.addVoice.permissionIntro.processingBody(speechLocale)}
              </p>
              <p className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
                {t.addVoice.permissionIntro.reviewAndStorageBody}
              </p>
            </div>

            {!isOnline ? (
              <InfoAlert tone="info" icon="wifiOff">
                {t.pwa.addVoiceOfflineNotice}
              </InfoAlert>
            ) : null}

            {micPermissionStatus === 'denied' ? (
              <InfoAlert tone="info" icon="micOff">
                {t.addVoice.permissionIntro.alreadyBlockedNotice}
              </InfoAlert>
            ) : null}

            <div className="flex flex-col sm:flex-row gap-sm">
              <Button
                type="button"
                variant="primary"
                size="lg"
                leadingIcon="mic"
                onClick={handleContinueWithVoice}
                className="sm:flex-1"
              >
                {t.addVoice.permissionIntro.continueWithVoiceBtn}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="lg"
                leadingIcon="keyboard"
                onClick={handleTypeInstead}
                className="sm:flex-1"
              >
                {t.addVoice.permissionIntro.typeInsteadBtn}
              </Button>
            </div>
          </section>
        )}

        {(captureState === 'ready' || captureState === 'listening') && (
          <section
            aria-label={t.addVoice.promptAria}
            className="flex flex-col items-center text-center gap-lg sm:gap-xl [@media(max-height:520px)]:gap-md w-full min-w-0"
          >
            <div className="flex flex-col gap-sm w-full min-w-0 items-center">
              <span
                role={captureState === 'listening' ? 'status' : undefined}
                className={`inline-flex items-center justify-center gap-xs self-center max-w-full px-md py-xs rounded-full font-label text-label-md [overflow-wrap:anywhere] ${
                  captureState === 'listening'
                    ? 'bg-primary-container text-on-primary-container'
                    : 'bg-surface-container-low border border-outline-variant text-on-surface-variant'
                }`}
              >
                <Icon
                  name={captureState === 'listening' ? 'hearing' : 'mic'}
                  className="w-4 h-4 shrink-0"
                />
                <span className="min-w-0">
                  {captureState === 'listening'
                    ? t.addVoice.listening
                    : t.addVoice.tapMicToSpeak}
                </span>
              </span>

              <h1 className="font-headline text-headline-lg text-on-surface max-w-full [overflow-wrap:anywhere]">
                {currentStepPrompt}
              </h1>

              <p
                className={`font-body text-body-md text-on-surface-variant max-w-full [overflow-wrap:anywhere] ${
                  isHindi ? 'font-devanagari' : ''
                }`}
              >
                {currentStep.example}
              </p>

              <div className="flex flex-col items-center gap-xs pt-xs w-full min-w-0">
                <div className="flex flex-wrap items-center justify-center gap-xs max-w-full">
                  {spokenPromptsEnabled ? (
                    <>
                      <button
                        type="button"
                        onClick={handleTogglePromptSpeech}
                        className={`inline-flex items-center gap-xs min-h-[44px] max-w-full px-md py-xs rounded-full border font-label text-label-sm transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary ${
                          isPromptSpeaking
                            ? 'bg-secondary border-secondary text-on-secondary'
                            : 'bg-surface-container-low border-outline-variant text-primary hover:bg-primary-container/40'
                        }`}
                      >
                        <Icon
                          name={isPromptSpeaking ? 'close' : 'volumeUp'}
                          className="w-4 h-4 shrink-0"
                        />
                        <span className="min-w-0 [overflow-wrap:anywhere]">
                          {isPromptSpeaking
                            ? t.addVoice.stopPrompt
                            : t.addVoice.hearPrompt}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={muteSpokenPrompts}
                        className="inline-flex items-center gap-xs min-h-[44px] max-w-full px-md py-xs rounded-full bg-surface-container-low border border-outline-variant font-label text-label-sm text-on-surface-variant hover:bg-surface-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                      >
                        <span className="min-w-0 [overflow-wrap:anywhere]">{t.addVoice.muteAudio}</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="inline-flex items-center gap-xs min-h-[44px] max-w-full px-md py-xs rounded-full bg-surface-container-low border border-outline-variant font-label text-label-sm text-on-surface-variant [overflow-wrap:anywhere]">
                        {t.addVoice.spokenPromptsOff}
                      </span>
                      <button
                        type="button"
                        onClick={unmuteSpokenPrompts}
                        className="inline-flex items-center gap-xs min-h-[44px] max-w-full px-md py-xs rounded-full bg-surface-container-lowest border border-outline-variant font-label text-label-sm text-primary hover:bg-surface-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                      >
                        <Icon name="volumeUp" className="w-4 h-4 shrink-0" />
                        <span className="min-w-0 [overflow-wrap:anywhere]">{t.addVoice.unmuteAudio}</span>
                      </button>
                    </>
                  )}
                </div>

                {speechStatus === 'unsupported' || speechStatus === 'error' ? (
                  <p
                    role="status"
                    className="font-body text-body-sm text-on-surface-variant max-w-sm [overflow-wrap:anywhere]"
                  >
                    {t.addVoice.speechUnavailableNotice}
                  </p>
                ) : spokenPromptsEnabled ? (
                  <p className="font-body text-body-sm text-outline max-w-sm [overflow-wrap:anywhere]">
                    {t.addVoice.guidanceAudioHint}
                  </p>
                ) : null}

                {!isOnline ? (
                  <InfoAlert
                    tone="info"
                    icon="wifiOff"
                    className="w-full text-left max-w-md mt-xs"
                  >
                    {t.pwa.addVoiceOfflineNotice}
                  </InfoAlert>
                ) : null}
              </div>
            </div>

            {/* Large Signature Microphone Button */}
            <div className="flex flex-col items-center gap-lg py-sm w-full min-w-0">
              <button
                type="button"
                onClick={
                  captureState === 'listening' ? stopListening : startListening
                }
                aria-label={
                  captureState === 'listening'
                    ? t.addVoice.stopListeningAria(currentStep.shortLabel)
                    : t.addVoice.startListeningAria(currentStep.shortLabel)
                }
                className={`relative w-28 h-28 sm:w-32 sm:h-32 [@media(max-height:520px)]:w-24 [@media(max-height:520px)]:h-24 rounded-full flex items-center justify-center shadow-md ring-8 transition-transform duration-state-change motion-safe:hover:scale-[1.02] motion-safe:active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-secondary ${
                  captureState === 'listening'
                    ? 'bg-secondary text-on-secondary ring-secondary-container'
                    : 'bg-primary text-on-primary ring-primary-container'
                }`}
              >
                <Icon name="mic" filled className="w-11 h-11 sm:w-12 sm:h-12 [@media(max-height:520px)]:w-9 [@media(max-height:520px)]:h-9" />
              </button>

              {captureState === 'listening' ? (
                <>
                  <div
                    className="flex items-center justify-center gap-xs h-10"
                    aria-hidden="true"
                  >
                    <span className="w-1.5 h-6 rounded-full bg-secondary wave-bar" />
                    <span className="w-1.5 h-9 rounded-full bg-primary wave-bar wave-bar-2" />
                    <span className="w-1.5 h-10 rounded-full bg-secondary wave-bar wave-bar-3" />
                    <span className="w-1.5 h-7 rounded-full bg-primary wave-bar wave-bar-4" />
                    <span className="w-1.5 h-5 rounded-full bg-secondary wave-bar wave-bar-5" />
                  </div>

                  {interimTranscript ? (
                    <p
                      aria-live="off"
                      className="w-full max-w-md px-md sm:px-lg py-sm rounded-md bg-surface-container-lowest border border-outline-variant font-body text-body-md text-on-surface-variant [overflow-wrap:anywhere]"
                    >
                      {t.addVoice.hearingPrefix}{' '}
                      <span className="text-on-surface">{interimTranscript}</span>
                    </p>
                  ) : null}

                  <Button
                    variant="secondary"
                    size="md"
                    leadingIcon="close"
                    onClick={stopListening}
                  >
                    {t.addVoice.stopListening}
                  </Button>
                </>
              ) : (
                <div className="flex flex-col items-center gap-md w-full">
                  <p className="font-body text-body-sm text-outline max-w-xs">
                    {currentStep.field === 'repeat'
                      ? t.addVoice.repeatStep.supportedHint
                      : currentStep.field === 'scheduledDate'
                        ? t.addVoice.dateStep.orPickHint
                        : t.addVoice.readyHint}
                  </p>
                  {currentStep.field === 'repeat' ? (
                    <Button
                      variant="secondary"
                      size="md"
                      leadingIcon="repeat"
                      onClick={handleOpenManualRepeatChoice}
                    >
                      {t.addVoice.repeatStep.chooseManualBtn}
                    </Button>
                  ) : null}

                  {currentStep.field === 'scheduledDate' ? (
                    <div className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg p-lg text-left flex flex-col gap-md shadow-whisper">
                      <FormField
                        inputRef={dateInputRef}
                        id="voice-direct-date"
                        type="date"
                        min={getLocalTodayDateKey()}
                        leadingIcon="today"
                        label={
                          capturedRepeat?.type === 'daily' ||
                          capturedRepeat?.type === 'weekly'
                            ? t.addType.startDateLabel
                            : t.addType.onceDateLabel
                        }
                        hint={
                          capturedRepeat?.type === 'daily' ||
                          capturedRepeat?.type === 'weekly'
                            ? t.addType.startDateHint
                            : t.addType.onceDateHint
                        }
                        value={capturedDate}
                        onChange={(e) => {
                          setCapturedDate(e.target.value);
                          setDateValidationError(undefined);
                        }}
                        error={dateValidationError}
                        tabular
                      />
                      <Button
                        variant="primary"
                        size="lg"
                        fullWidth
                        trailingIcon="arrowForward"
                        onClick={handleConfirmStep}
                      >
                        {t.addVoice.dateStep.usePickedDateBtn}
                      </Button>
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Transcript Review State (including Repeat and Date confirmation/picker) */}
        {captureState === 'review' && (
          <section
            aria-label={t.addVoice.reviewAria}
            className="w-full min-w-0 bg-surface-container-lowest border-2 border-primary/35 rounded-lg p-md sm:p-xl flex flex-col gap-lg shadow-whisper"
          >
            <div className="flex flex-col gap-xs min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-xs min-w-0">
                <span className="font-mono text-label-sm text-primary min-w-0 [overflow-wrap:anywhere]">
                  {t.addVoice.recognizedTag(currentStep.shortLabel)}
                </span>
                {speechConfidence !== null ? (
                  <span
                    data-testid="voice-confidence-pill"
                    className={`inline-flex items-center max-w-full px-sm py-0.5 rounded-full font-label text-label-sm [overflow-wrap:anywhere] ${
                      isLowSpeechConfidence(speechConfidence)
                        ? 'bg-warning-container text-on-warning-container'
                        : 'bg-surface-container-low border border-outline-variant text-on-surface-variant'
                    }`}
                  >
                    {t.addVoice.confidenceReportedLabel(
                      Math.round(speechConfidence * 100),
                    )}
                  </span>
                ) : null}
              </div>
              <h1 className="font-headline text-headline-md text-on-surface [overflow-wrap:anywhere]">
                {currentStepPrompt}
              </h1>
            </div>

            {speechConfidence !== null && isLowSpeechConfidence(speechConfidence) ? (
              <div
                role="status"
                data-testid="voice-low-confidence-notice"
                className="rounded-lg bg-warning-container/60 border border-outline-variant p-md flex items-start gap-sm"
              >
                <Icon
                  name="hearingDisabled"
                  className="w-5 h-5 mt-0.5 text-on-warning-container shrink-0"
                />
                <div className="flex flex-col gap-xs min-w-0">
                  <p className="font-title text-title-sm text-on-surface">
                    {t.addVoice.lowConfidenceTitle}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {t.addVoice.lowConfidenceBody}
                  </p>
                </div>
              </div>
            ) : null}

            {currentStep.field === 'repeat' ? (
              <>
                {currentTranscript.trim() ? (
                  <div className="bg-primary-container/50 border border-primary/25 rounded-lg p-lg flex flex-col gap-xs">
                    <span className="font-label text-label-sm text-on-primary-container">
                      {t.addVoice.recognizedIntro}
                    </span>
                    <p className="font-title text-title-lg text-on-surface [overflow-wrap:anywhere]">
                      “{currentTranscript}”
                    </p>
                  </div>
                ) : null}

                {currentTranscript.trim() && !repeatSpokenMatched ? (
                  <div
                    role="alert"
                    className="rounded-lg bg-warning-container/60 border border-outline-variant p-md flex items-start gap-sm"
                  >
                    <Icon
                      name="hearingDisabled"
                      className="w-5 h-5 mt-0.5 text-on-warning-container shrink-0"
                    />
                    <div className="flex flex-col gap-xs min-w-0">
                      <p className="font-title text-title-sm text-on-surface">
                        {t.addVoice.repeatStep.unmatchedTitle}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {t.addVoice.repeatStep.unmatchedBody}
                      </p>
                    </div>
                  </div>
                ) : null}

                {(() => {
                  const confirmedRepeat = validateRepeatSelection(capturedRepeat);
                  if (confirmedRepeat) {
                    return (
                      <div className="rounded-md bg-success-container/60 border border-success/30 px-md py-sm flex flex-col gap-0.5">
                        <span className="font-label text-label-sm text-on-success-container">
                          {t.addVoice.repeatStep.matchedHeading}
                        </span>
                        <span className="inline-flex items-center gap-xs font-title text-title-sm text-on-surface">
                          <Icon
                            name="repeat"
                            className="w-4 h-4 text-primary shrink-0"
                          />
                          <span>
                            {formatRepeatScheduleLabel(confirmedRepeat, t)}
                          </span>
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant">
                          {t.addVoice.repeatStep.matchedConfirmNote}
                        </span>
                      </div>
                    );
                  }
                  if (capturedRepeat?.type === 'weekly') {
                    return (
                      <InfoAlert tone="info" icon="repeat">
                        {t.addVoice.repeatStep.selectDaysPromptNote}
                      </InfoAlert>
                    );
                  }
                  return null;
                })()}

                <RepeatScheduleField
                  idPrefix="voice-repeat"
                  value={capturedRepeat}
                  onChange={(next) => {
                    setCapturedRepeat(next);
                    setRepeatValidationError(undefined);
                  }}
                  error={repeatValidationError}
                  firstRadioRef={firstRepeatRadioRef}
                  firstDayRef={firstRepeatDayRef}
                />
              </>
            ) : currentStep.field === 'scheduledDate' ? (
              <>
                {currentTranscript.trim() ? (
                  <div className="bg-primary-container/50 border border-primary/25 rounded-lg p-lg flex flex-col gap-xs">
                    <span className="font-label text-label-sm text-on-primary-container">
                      {t.addVoice.recognizedIntro}
                    </span>
                    <p className="font-title text-title-lg text-on-surface [overflow-wrap:anywhere]">
                      “{currentTranscript}”
                    </p>
                  </div>
                ) : null}

                {currentTranscript.trim() && !dateSpokenMatched ? (
                  <div
                    role="alert"
                    className="rounded-lg bg-warning-container/60 border border-outline-variant p-md flex items-start gap-sm"
                  >
                    <Icon
                      name="hearingDisabled"
                      className="w-5 h-5 mt-0.5 text-on-warning-container shrink-0"
                    />
                    <div className="flex flex-col gap-xs min-w-0">
                      <p className="font-title text-title-sm text-on-surface">
                        {t.addVoice.dateStep.unmatchedDateTitle}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {t.addVoice.dateStep.unmatchedDateBody}
                      </p>
                    </div>
                  </div>
                ) : null}

                {(() => {
                  const dateErr = capturedDate ? validateVoiceDateSelection(capturedDate) : undefined;
                  if (dateErr) {
                    return (
                      <InfoAlert tone="info" icon="today">
                        {t.addVoice.dateStep.pastDateWarning}
                      </InfoAlert>
                    );
                  }
                  if (capturedDate && isValidDateKey(capturedDate)) {
                    return (
                      <div className="rounded-md bg-success-container/60 border border-success/30 px-md py-sm flex flex-col gap-0.5">
                        <span className="font-label text-label-sm text-on-success-container">
                          {t.addVoice.dateStep.matchedDatePrefix}
                        </span>
                        <span className="inline-flex items-center gap-xs font-title text-title-sm text-on-surface">
                          <Icon name="today" className="w-4 h-4 text-primary shrink-0" />
                          <span>{formatDateKeyDisplay(capturedDate, language)}</span>
                        </span>
                      </div>
                    );
                  }
                  return null;
                })()}

                <FormField
                  inputRef={dateInputRef}
                  id="voice-review-date"
                  type="date"
                  min={getLocalTodayDateKey()}
                  leadingIcon="today"
                  label={
                    capturedRepeat?.type === 'daily' ||
                    capturedRepeat?.type === 'weekly'
                      ? t.addType.startDateLabel
                      : t.addType.onceDateLabel
                  }
                  hint={
                    capturedRepeat?.type === 'daily' ||
                    capturedRepeat?.type === 'weekly'
                      ? t.addType.startDateHint
                      : t.addType.onceDateHint
                  }
                  value={capturedDate}
                  onChange={(e) => {
                    setCapturedDate(e.target.value);
                    setDateValidationError(undefined);
                  }}
                  error={
                    dateValidationError ??
                    (capturedDate ? validateVoiceDateSelection(capturedDate) : undefined)
                  }
                  tabular
                />
              </>
            ) : (
              <>
                <div className="bg-primary-container/50 border border-primary/25 rounded-lg p-md sm:p-lg flex flex-col gap-xs min-w-0">
                  <span className="font-label text-label-sm text-on-primary-container [overflow-wrap:anywhere]">
                    {t.addVoice.recognizedIntro}
                  </span>
                  <p
                    data-testid="voice-verbatim-transcript"
                    className="font-title text-title-lg text-on-surface [overflow-wrap:anywhere]"
                  >
                    “{rawRecognizedTranscript || currentTranscript}”
                  </p>
                </div>

                {currentStep.field === 'scheduledTimeText' ? (
                  <FormField
                    inputRef={timeInputRef}
                    id="voice-edit-spoken-time"
                    type="time"
                    label={t.addVoice.editTranscriptLabel(currentStep.shortLabel)}
                    hint={t.addVoice.timeFieldHint}
                    value={parseSpokenTimeTo24Hour(currentTranscript)}
                    onChange={(e) => {
                      setCurrentTranscript(e.target.value);
                      setTranscriptValidationError(undefined);
                    }}
                    error={transcriptValidationError}
                    required
                  />
                ) : (
                  <FormField
                    inputRef={transcriptInputRef}
                    id="voice-edit-recognized-field"
                    type="text"
                    label={t.addVoice.editTranscriptLabel(currentStep.shortLabel)}
                    hint={t.addVoice.editTranscriptHint}
                    value={currentTranscript}
                    onChange={(e) => {
                      setCurrentTranscript(e.target.value);
                      setTranscriptValidationError(undefined);
                    }}
                    error={transcriptValidationError}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    required
                  />
                )}

                {currentStep.field === 'doseText' &&
                parseExplicitMealDoseSchedule(rawRecognizedTranscript) === currentTranscript ? (
                  <InfoAlert tone="info" icon="repeat">
                    {t.addVoice.structuredDoseFormatNote(currentTranscript)}
                  </InfoAlert>
                ) : null}

                <p className="font-body text-body-sm text-on-surface-variant min-w-0 [overflow-wrap:anywhere]">
                  {t.addVoice.recognizedNote}
                </p>
              </>
            )}

            <div className="flex flex-col gap-sm">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                trailingIcon="arrowForward"
                onClick={handleConfirmStep}
              >
                {currentStep.confirmLabel}
              </Button>

              <div className="flex flex-col sm:flex-row gap-sm">
                <Button
                  variant="secondary"
                  size="md"
                  leadingIcon="refresh"
                  onClick={handleRetryField}
                  className="sm:flex-1"
                >
                  {t.addVoice.retryField}
                </Button>
                <Button
                  variant="subtle"
                  size="md"
                  leadingIcon="keyboard"
                  onClick={handleTypeInstead}
                  className="sm:flex-1"
                >
                  {t.addVoice.typeInstead}
                </Button>
              </div>

              <Button
                variant="subtle"
                size="md"
                fullWidth
                leadingIcon="translate"
                onClick={handleSwitchLanguage}
              >
                {t.addVoice.switchToOtherLangBtn(isHindi)}
              </Button>
            </div>
          </section>
        )}

        {/* Calm Error / Unsupported / Permission Denied / No Speech States */}
        {isErrorState && (
          <section
            role="alert"
            aria-live="polite"
            className="flex flex-col items-center text-center gap-lg sm:gap-xl min-w-0 bg-surface-container-lowest border border-outline-variant rounded-lg p-lg sm:p-xl shadow-whisper"
          >
            <div
              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center shrink-0 ${
                captureState === 'unsupported'
                  ? 'bg-secondary-container text-on-secondary-container'
                  : 'bg-warning-container text-on-warning-container'
              }`}
            >
              <Icon name={errorIcon} className="w-8 h-8 sm:w-9 sm:h-9" />
            </div>

            <div className="flex flex-col gap-sm min-w-0 w-full">
              <h1 className="font-headline text-headline-md text-on-surface [overflow-wrap:anywhere]">
                {captureState === 'unsupported'
                  ? t.addVoice.unsupportedHeading
                  : errorDetails?.title ?? t.addVoice.unavailableFallbackTitle}
              </h1>
              <p className="font-body text-body-md text-on-surface-variant max-w-prose mx-auto [overflow-wrap:anywhere]">
                {captureState === 'unsupported'
                  ? t.addVoice.unsupportedBody
                  : errorDetails?.message ?? t.addVoice.unavailableFallbackBody}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-sm sm:gap-md w-full">
              {captureState !== 'unsupported' ? (
                <Button
                  variant="primary"
                  size="md"
                  leadingIcon={
                    captureState === 'mic-denied' ? 'refresh' : 'mic'
                  }
                  onClick={handleRetryField}
                  className="w-full sm:w-auto sm:flex-1"
                >
                  {captureState === 'mic-denied'
                    ? t.addVoice.tryMicAgain
                    : t.addVoice.trySpeakingAgain}
                </Button>
              ) : null}

              {captureState !== 'unsupported' &&
              captureState !== 'mic-denied' ? (
                <Button
                  variant="secondary"
                  size="md"
                  leadingIcon="translate"
                  onClick={handleSwitchLanguage}
                  className="w-full sm:w-auto sm:flex-1"
                >
                  {t.addVoice.switchToOtherLangBtn(isHindi)}
                </Button>
              ) : null}

              <Button
                variant={captureState === 'unsupported' ? 'primary' : 'subtle'}
                size="md"
                leadingIcon="keyboard"
                onClick={handleTypeInstead}
                className="w-full sm:w-auto sm:flex-1"
              >
                {captureState === 'unsupported'
                  ? t.addVoice.typeDetailsInstead
                  : t.addVoice.typeInstead}
              </Button>
            </div>
          </section>
        )}
      </div>

      {/* Bottom Actions: Cancel & Type This Instead */}
      <div className="flex flex-wrap items-center justify-between gap-sm pt-md border-t border-outline-variant">
        <Button variant="tertiary" size="md" onClick={handleCancel}>
          {t.common.cancel}
        </Button>

        {captureState !== 'unsupported' &&
        captureState !== 'permission-intro' ? (
          <Button
            variant="secondary"
            size="md"
            leadingIcon="keyboard"
            onClick={handleTypeInstead}
          >
            {t.addVoice.typeInstead}
          </Button>
        ) : null}
      </div>
    </AppLayout>
  );
}
