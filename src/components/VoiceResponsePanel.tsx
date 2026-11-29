import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppState } from '../context/AppStateContext';
import { usePwa } from '../context/PwaContext';
import { useTranslation } from '../i18n/useTranslation';
import {
  classifySpeechError,
  extractSpeechTranscripts,
  getSpeechRecognitionConstructor,
  getSpeechRecognitionLang,
  getSpeechStartErrorCode,
  isLowSpeechConfidence,
  matchReminderVoiceCommand,
  type ReminderVoiceCommand,
  type SpeechRecognitionInstance,
} from '../lib/speech';
import { Button } from './Button';
import { Icon } from './Icon';

type VoiceResponseState =
  | { status: 'ready' }
  | { status: 'unsupported' }
  | { status: 'listening'; interimTranscript: string }
  | {
      status: 'confirm';
      transcript: string;
      command: ReminderVoiceCommand;
      confidence: number | null;
    }
  | { status: 'unrecognized'; transcript: string; confidence: number | null }
  | { status: 'error'; errorCode: string };

interface VoiceResponsePanelProps {
  reminderId: string;
  medicineName: string;
  onConfirmTaken: () => void;
  onConfirmRemindLater: () => void;
}

/**
 * Explicit tap-to-speak response control for Reminder due ("Taken" / "Remind me later").
 * Never auto-starts the microphone, never mutates reminder state before explicit confirmation,
 * and aborts active recognition on cancel or screen exit.
 */
export function VoiceResponsePanel({
  reminderId,
  medicineName,
  onConfirmTaken,
  onConfirmRemindLater,
}: VoiceResponsePanelProps) {
  const { speechStatus, stopSpeaking, toggleLanguage } = useAppState();
  const { isOnline } = usePwa();
  const { t, language, isHindi } = useTranslation();

  const [voiceState, setVoiceState] = useState<VoiceResponseState>(() =>
    getSpeechRecognitionConstructor()
      ? { status: 'ready' }
      : { status: 'unsupported' },
  );

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const intentionalStopRef = useRef(false);
  const receivedFinalRef = useRef(false);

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

  const cancelListening = useCallback(() => {
    cleanupRecognition(true);
    setVoiceState(
      getSpeechRecognitionConstructor()
        ? { status: 'ready' }
        : { status: 'unsupported' },
    );
  }, [cleanupRecognition]);

  // Stop listening when leaving the screen, switching reminders, or switching language.
  useEffect(() => {
    cleanupRecognition(true);
    setVoiceState(
      getSpeechRecognitionConstructor()
        ? { status: 'ready' }
        : { status: 'unsupported' },
    );
    const handlePageHide = () => {
      cleanupRecognition(true);
    };
    window.addEventListener('pagehide', handlePageHide);
    return () => {
      window.removeEventListener('pagehide', handlePageHide);
      cleanupRecognition(true);
    };
  }, [cleanupRecognition, language, reminderId]);

  // Keep speech output and microphone listening mutually exclusive.
  useEffect(() => {
    if (speechStatus === 'speaking' && voiceState.status === 'listening') {
      cancelListening();
    }
  }, [cancelListening, speechStatus, voiceState.status]);

  // Allow keyboard Escape to stop listening cleanly.
  useEffect(() => {
    if (voiceState.status !== 'listening') return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        cancelListening();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cancelListening, voiceState.status]);

  const startListening = useCallback(() => {
    stopSpeaking();
    const SpeechCtor = getSpeechRecognitionConstructor();
    if (!SpeechCtor) {
      setVoiceState({ status: 'unsupported' });
      return;
    }

    cleanupRecognition(true);
    intentionalStopRef.current = false;
    receivedFinalRef.current = false;

    try {
      const recognition = new SpeechCtor();
      recognition.lang = getSpeechRecognitionLang(language);
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setVoiceState((prev) =>
          prev.status === 'listening'
            ? prev
            : { status: 'listening', interimTranscript: '' },
        );
      };

      recognition.onresult = (event) => {
        const { finalTranscript, interimTranscript, confidence } =
          extractSpeechTranscripts(event.results);

        if (finalTranscript.length > 0) {
          receivedFinalRef.current = true;
          try {
            recognition.stop();
          } catch {
            // Ignore if already stopping.
          }
          const matchedCommand = matchReminderVoiceCommand(
            finalTranscript,
            language,
          );
          if (matchedCommand) {
            setVoiceState({
              status: 'confirm',
              transcript: finalTranscript,
              command: matchedCommand,
              confidence,
            });
          } else {
            setVoiceState({
              status: 'unrecognized',
              transcript: finalTranscript,
              confidence,
            });
          }
          return;
        }

        if (interimTranscript) {
          setVoiceState({
            status: 'listening',
            interimTranscript,
          });
        }
      };

      recognition.onerror = (event) => {
        if (event.error === 'aborted' && intentionalStopRef.current) {
          return;
        }
        receivedFinalRef.current = false;
        setVoiceState({
          status: 'error',
          errorCode: event.error,
        });
      };

      recognition.onend = () => {
        if (recognitionRef.current === recognition) {
          recognitionRef.current = null;
        }
        if (intentionalStopRef.current || receivedFinalRef.current) {
          return;
        }
        setVoiceState((prev) =>
          prev.status === 'listening'
            ? { status: 'error', errorCode: 'no-speech' }
            : prev,
        );
      };

      recognitionRef.current = recognition;
      setVoiceState({ status: 'listening', interimTranscript: '' });
      recognition.start();
    } catch (err) {
      setVoiceState({ status: 'error', errorCode: getSpeechStartErrorCode(err) });
    }
  }, [cleanupRecognition, language, stopSpeaking]);

  const handleConfirmCommand = (command: ReminderVoiceCommand) => {
    cleanupRecognition(true);
    stopSpeaking();
    if (command === 'taken') {
      onConfirmTaken();
    } else {
      onConfirmRemindLater();
    }
  };

  const speechLocale = getSpeechRecognitionLang(language);

  if (voiceState.status === 'unsupported') {
    return (
      <section
        aria-label={t.reminderDue.voiceResponseAria}
        className="w-full min-w-0 rounded-lg border border-outline-variant bg-surface-container-low/80 p-md text-left flex items-start gap-sm"
      >
        <Icon name="micOff" className="w-5 h-5 text-outline shrink-0 mt-0.5" />
        <div className="flex flex-col gap-0.5 min-w-0 flex-1">
          <p className="font-title text-title-sm text-on-surface [overflow-wrap:anywhere]">
            {t.reminderDue.voiceUnsupportedTitle}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
            {t.reminderDue.voiceUnsupportedBody}
          </p>
        </div>
      </section>
    );
  }

  const politeAnnouncement = (() => {
    switch (voiceState.status) {
      case 'listening':
        return t.reminderDue.voiceListeningHeading;
      case 'confirm':
        return `${t.reminderDue.voiceHeardLabel(voiceState.transcript)} ${
          voiceState.command === 'taken'
            ? t.reminderDue.voiceConfirmTakenTitle(medicineName)
            : t.reminderDue.voiceConfirmLaterTitle(medicineName)
        }`;
      case 'unrecognized':
        return `${t.reminderDue.voiceHeardLabel(voiceState.transcript)} ${t.reminderDue.voiceUnclearHeading}`;
      case 'error': {
        const info = classifySpeechError(voiceState.errorCode, language);
        const body =
          info.status === 'mic-denied'
            ? t.reminderDue.voiceMicDeniedMessage
            : `${info.message} ${t.reminderDue.voiceUseButtonsInstead}`;
        return `${info.title}. ${body}`;
      }
      default:
        return '';
    }
  })();

  return (
    <section
      aria-label={t.reminderDue.voiceResponseAria}
      className="w-full min-w-0 rounded-lg border border-outline-variant bg-surface-container-low/80 p-md sm:p-lg flex flex-col gap-md text-left"
    >
      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {politeAnnouncement}
      </p>

      {voiceState.status === 'ready' && (
        <div className="flex flex-col gap-sm items-center text-center min-w-0">
          <Button
            type="button"
            variant="secondary"
            size="md"
            fullWidth
            leadingIcon="mic"
            onClick={startListening}
          >
            {t.reminderDue.sayResponseBtn}
          </Button>
          <p className="font-body text-body-sm text-on-surface-variant max-w-full [overflow-wrap:anywhere]">
            {t.reminderDue.voiceCommandsHint(speechLocale)}
          </p>
          {!isOnline ? (
            <p
              role="status"
              className="font-body text-body-sm text-secondary font-medium max-w-full [overflow-wrap:anywhere]"
            >
              {t.pwa.dueVoiceOfflineNotice}
            </p>
          ) : null}
        </div>
      )}

      {voiceState.status === 'listening' && (
        <div className="flex flex-col gap-md items-center text-center min-w-0">
          <div className="inline-flex flex-wrap items-center justify-center gap-sm max-w-full px-md py-xs rounded-full bg-secondary-container text-on-secondary-container font-label text-label-md">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-primary shrink-0 motion-safe:animate-pulse" />
            <span className="min-w-0 [overflow-wrap:anywhere]">{t.reminderDue.voiceListeningHeading}</span>
          </div>

          <p className="font-body text-body-sm text-on-surface-variant max-w-full [overflow-wrap:anywhere]">
            {t.reminderDue.voiceListeningHint}
          </p>

          {voiceState.interimTranscript && (
            <p
              aria-live="off"
              className="w-full min-w-0 rounded-md bg-surface-container-lowest border border-outline-variant px-md py-sm font-body text-body-md text-on-surface [overflow-wrap:anywhere]"
            >
              {t.reminderDue.voiceInterimPrefix} {voiceState.interimTranscript}
            </p>
          )}

          <Button
            type="button"
            variant="secondary"
            size="md"
            leadingIcon="close"
            onClick={cancelListening}
            className="w-full sm:w-auto"
          >
            {t.reminderDue.voiceCancelBtn}
          </Button>
        </div>
      )}

      {voiceState.status === 'confirm' && (
        <div className="flex flex-col gap-md min-w-0">
          <div className="rounded-md bg-surface-container-lowest border border-primary/30 px-md py-sm flex flex-col gap-xs min-w-0">
            <span className="font-label text-label-sm text-primary [overflow-wrap:anywhere]">
              {t.reminderDue.voiceHeardLabel(voiceState.transcript)}
            </span>
            <p className="font-title text-title-md text-on-surface [overflow-wrap:anywhere]">
              {voiceState.command === 'taken'
                ? t.reminderDue.voiceConfirmTakenTitle(medicineName)
                : t.reminderDue.voiceConfirmLaterTitle(medicineName)}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
              {voiceState.command === 'taken'
                ? t.reminderDue.voiceConfirmTakenHint
                : t.reminderDue.voiceConfirmLaterHint}
            </p>
            {isLowSpeechConfidence(voiceState.confidence) &&
            voiceState.confidence !== null ? (
              <p className="font-body text-body-sm text-on-warning-container bg-warning-container/60 rounded-sm px-sm py-xs [overflow-wrap:anywhere]">
                {t.reminderDue.voiceLowConfidenceNote(
                  Math.round(voiceState.confidence * 100),
                )}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-sm">
            <Button
              type="button"
              variant="primary"
              size="md"
              leadingIcon={
                voiceState.command === 'taken' ? 'checkCircle' : 'snooze'
              }
              onClick={() => handleConfirmCommand(voiceState.command)}
              className="w-full sm:w-auto sm:flex-1"
            >
              {voiceState.command === 'taken'
                ? t.reminderDue.voiceConfirmTakenBtn
                : t.reminderDue.voiceConfirmLaterBtn}
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="md"
              leadingIcon="refresh"
              onClick={startListening}
              className="w-full sm:w-auto"
            >
              {t.reminderDue.voiceTryAgainBtn}
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={cancelListening}
              className="w-full sm:w-auto"
            >
              {t.reminderDue.voiceCancelBtn}
            </Button>
          </div>
        </div>
      )}

      {voiceState.status === 'unrecognized' && (
        <div className="flex flex-col gap-md min-w-0">
          <div className="rounded-md bg-warning-container/60 border border-outline-variant px-md py-sm flex flex-col gap-xs min-w-0">
            <p className="font-label text-label-md text-on-warning-container [overflow-wrap:anywhere]">
              {t.reminderDue.voiceHeardLabel(voiceState.transcript)}
            </p>
            <p className="font-title text-title-sm text-on-surface [overflow-wrap:anywhere]">
              {t.reminderDue.voiceUnclearHeading}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
              {t.reminderDue.voiceUnclearBody}
            </p>
            {voiceState.confidence !== null ? (
              <p className="font-label text-label-sm text-on-warning-container [overflow-wrap:anywhere]">
                {t.addVoice.confidenceReportedLabel(
                  Math.round(voiceState.confidence * 100),
                )}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-sm">
            <Button
              type="button"
              variant="secondary"
              size="md"
              leadingIcon="mic"
              onClick={startListening}
              className="w-full sm:w-auto"
            >
              {t.reminderDue.voiceTryAgainBtn}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="md"
              leadingIcon="translate"
              onClick={toggleLanguage}
              className="w-full sm:w-auto"
            >
              {t.addVoice.switchToOtherLangBtn(isHindi)}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={cancelListening}
              className="w-full sm:w-auto"
            >
              {t.reminderDue.voiceCancelBtn}
            </Button>
          </div>
        </div>
      )}

      {voiceState.status === 'error' && (
        <div className="flex flex-col gap-md min-w-0">
          {(() => {
            const info = classifySpeechError(voiceState.errorCode, language);
            const messageText =
              info.status === 'mic-denied'
                ? t.reminderDue.voiceMicDeniedMessage
                : `${info.message} ${t.reminderDue.voiceUseButtonsInstead}`;
            return (
              <div className="rounded-md bg-warning-container/60 border border-outline-variant px-md py-sm flex flex-col gap-xs min-w-0">
                <p className="font-title text-title-sm text-on-surface [overflow-wrap:anywhere]">
                  {info.title}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
                  {messageText}
                </p>
              </div>
            );
          })()}

          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-sm">
            <Button
              type="button"
              variant="secondary"
              size="md"
              leadingIcon="mic"
              onClick={startListening}
              className="w-full sm:w-auto"
            >
              {t.reminderDue.voiceTryAgainBtn}
            </Button>
            {voiceState.errorCode === 'language-not-supported' ||
            voiceState.errorCode === 'no-speech' ? (
              <Button
                type="button"
                variant="secondary"
                size="md"
                leadingIcon="translate"
                onClick={toggleLanguage}
                className="w-full sm:w-auto"
              >
                {t.addVoice.switchToOtherLangBtn(isHindi)}
              </Button>
            ) : null}
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={cancelListening}
              className="w-full sm:w-auto"
            >
              {t.reminderDue.voiceCancelBtn}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
