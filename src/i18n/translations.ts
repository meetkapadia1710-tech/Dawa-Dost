import type {
  AppLanguage,
  ReminderResponseStatus,
  TimeOfDayGroup,
  WeekdayKey,
} from '../types/reminder';

/**
 * Canonical English UI copy dictionary for Dawa Dost.
 * User-entered reminder values (medicine names, dose text, clock times)
 * are never stored or translated here so user content stays exact.
 */
export const en = {
  common: {
    brandName: 'Dawa Dost',
    taglineSide: 'VOICE COMPANION',
    taglineFlow: 'VOICE ROUTINE COMPANION',
    helpingLabel: 'Helping:',
    setProfile: 'Set profile',
    onboardingFlow: 'Onboarding flow',
    addReminder: 'Add reminder',
    back: 'Back',
    cancel: 'Cancel',
    closeAndReturn: 'Close and return',
    open: 'Open',
    todayLabel: 'Today',
    backToToday: 'Back to today',
    viewToday: 'View today',
    demoDataShort: 'Demo data',
    demoExample: 'Demo example',
    demoStorageShort: 'Stored in this browser',
    demoDataBanner: 'Demo data • Stored in this browser only',
    safetyNotice:
      'Dawa Dost is a prototype reminder tool, not a medical service, and does not provide medical advice. Follow instructions from your healthcare professional.',
    allScreensShow: 'All 13 screens',
    allScreensHide: 'Hide all 13 screens',
    stepOf: (current: number, total: number) => `Step ${current} of ${total}`,
    stepBadge: (current: number, total: number) => `Step ${current} of ${total}`,
    loadDemoRoutine: 'Load demo routine',
    loadDemoScenario: 'Load demo scenario',
    resetDemo: 'Reset demo',
    demoLoadedMessage:
      'Demo scenario loaded with sample profile and sample reminder only.',
    demoResetWithUserMessage:
      'Demo scenario removed. Reminders you added stay saved on this device.',
    demoResetEmptyMessage: 'Demo scenario removed.',
    openReminders: 'Open Reminders',
    skipToContent: 'Skip to main content',
    safetyNoteAria: 'Reminder safety note',
    dismiss: 'Dismiss',
    formErrorSummary: 'Please check the highlighted fields before continuing.',
  },
  hideDetails: {
    hideDetailsBtn: 'Hide details',
    showDetailsBtn: 'Show details',
    hideAriaLabel:
      'Hide medicine names and dose details on screen for shared viewing',
    showAriaLabel: 'Show medicine names and dose details again on screen',
    maskedMedicine: 'Medicine details hidden',
    maskedDose: 'Dose details hidden',
    noticeTitle: 'Medicine names and doses are hidden',
    noticeBody:
      'Schedule times and response statuses stay visible. This is a visual display setting only—it does not lock, encrypt, or protect saved records on a device someone else can use.',
    audioHiddenNote:
      'While details are hidden, audio speaks only a general prompt—medicine names and dose text are not read aloud.',
    settingsLabel: 'Hide details on shared screens',
    settingsDesc:
      'Masks medicine names and dose text on Today, Reminders, Family, and Reminder due, and omits them from spoken prompts. This is a display setting only—it does not lock, encrypt, or protect data from anyone who can use this device.',
  },
  nav: {
    primaryAria: 'Primary navigation',
    sideBarAria: 'App sidebar',
    bottomAria: 'Bottom navigation',
    footerAria: 'Safety notice and demo context',
    allScreensAria: 'All 13 foundation screens',
    today: 'Today',
    reminders: 'Reminders',
    family: 'Family',
    settings: 'Settings',
    switchLangAria: 'Switch language between English and Hindi',
    changeMemberTitle: 'Change family member',
  },
  status: {
    taken: 'Taken',
    upcoming: 'Upcoming',
    due: 'Due',
    no_response: 'No response yet',
    snoozed: 'Remind me later',
    active: 'Active',
    paused: 'Paused',
    demo: 'Demo data',
  },
  timeGroups: {
    morning: 'Morning',
    afternoon: 'Afternoon',
    evening: 'Evening',
  } satisfies Record<TimeOfDayGroup, string>,
  greetings: {
    morning: 'Good morning',
    afternoon: 'Good afternoon',
    evening: 'Good evening',
  },
  sourceLabels: {
    enteredByYou: 'Entered by you',
    enteredByVoice: 'Entered by voice',
    demoSample: 'Demo entry • Sample schedule',
  },
  reminderCard: {
    tappedTakenAt: (time: string) =>
      `Tapped “Taken” at ${time} (user-reported)`,
    deferredUntil: (time: string) => `Deferred until ${time}`,
    deferredOriginal: (deferred: string, original: string) =>
      `Deferred until ${deferred} • Originally ${original}`,
    waitingTap: 'Waiting for an in-app tap',
    noResponseYetNote: 'No response yet',
    dueSnoozedNote: (snoozedDisplay: string, originalDisplay: string) =>
      `Remind me later (${snoozedDisplay}) reached • Originally ${originalDisplay}`,
    overlapSnoozeNote:
      'Same time as another reminder today — both stay separate without merging.',
    sampleTimeLabel: (time: string) => `Sample time • ${time}`,
    onceDateLabel: (date: string) => `Date: ${date}`,
    startDateLabel: (date: string) => `Starts: ${date}`,
    occurrenceDateLabel: (date: string) => `Occurrence: ${date}`,
    missingDateBadge: 'Needs schedule date',
    missingDateHint:
      'No schedule date saved yet. Review its schedule before future reminders run.',
    reviewScheduleBtn: 'Review schedule',
    upcomingOccurrencesHeading: (count: number) =>
      `Upcoming occurrences (${count})`,
    pastHistoryHeading: (count: number) => `Response history (${count})`,
    noUpcomingPaused: 'Future occurrences are stopped while paused.',
    showAllOccurrences: (count: number) => `Show all (${count})`,
    showFewerOccurrences: 'Show fewer',
  },
  repeat: {
    fieldLabel: 'Repeat (required)',
    instructionNote:
      'Choose the schedule exactly as given by your healthcare professional.',
    multipleTimesNote:
      'If you have reminders at multiple times, create a separate reminder for each time.',
    once: 'Once',
    onceDesc: 'Remind once without repeating',
    everyDay: 'Every day',
    everyDayDesc: 'Repeats every day at this time',
    selectedDays: 'Selected days of the week',
    selectedDaysDesc: 'Pick specific days of the week',
    daysGroupLabel: 'Choose days of the week',
    selectedDaysSummary: (daysList: string) => `Selected days: ${daysList}`,
    summaryBadgeLabel: 'Repeat',
    missingRepeatError:
      'Please choose Once, Every day, or Selected days of the week.',
    missingDaysError: 'Please select at least one day of the week.',
    weekdays: {
      mon: { short: 'Mon', full: 'Monday' },
      tue: { short: 'Tue', full: 'Tuesday' },
      wed: { short: 'Wed', full: 'Wednesday' },
      thu: { short: 'Thu', full: 'Thursday' },
      fri: { short: 'Fri', full: 'Friday' },
      sat: { short: 'Sat', full: 'Saturday' },
      sun: { short: 'Sun', full: 'Sunday' },
    } satisfies Record<WeekdayKey, { short: string; full: string }>,
  },
  today: {
    routineForMember: (name: string) =>
      `Today’s routine for ${name}, entered by you.`,
    demoProfileSubline: (name: string) =>
      `Demo profile: ${name} • Fictional sample data on this device`,
    routineWaitingSetup:
      'Today’s routine on this device, waiting for caregiver setup.',
    summaryHeading: 'Today’s routine',
    summaryAria: 'Today’s routine summary',
    addAria: 'Add a reminder',
    emptyAria: 'No reminders empty state',
    noActiveScheduled: 'No active reminders scheduled for today',
    summaryScheduled: (total: number) =>
      `${total} ${total === 1 ? 'reminder' : 'reminders'} scheduled`,
    summaryTaken: (count: number) => `${count} tapped Taken`,
    summaryDue: (count: number) => `${count} due`,
    summaryUpcoming: (count: number) => `${count} upcoming`,
    summaryDeferred: (count: number) => `${count} deferred`,
    summaryNoResponse: (count: number) => `${count} no response yet`,
    dueTodayHeading: (count: number) =>
      count === 1 ? 'Due today (1)' : `Due today (${count})`,
    dueTodaySubtitle:
      'These reminders have reached their scheduled or deferred time today. Choose one to open and respond.',
    dueAlertBanner: (count: number) =>
      count === 1
        ? '1 reminder is due today.'
        : `${count} reminders are due today.`,
    dueAlertChooseLink: 'Choose on Today →',
    tryDemoCta: 'Try demo reminder now',
    allPausedHeading: 'All reminders are paused',
    emptyHeading: 'No reminders yet',
    otherDaysHeading: 'No reminders scheduled for today',
    allPausedBody:
      'Resume a scheduled reminder in Reminders, or add a new reminder for today.',
    otherDaysBody:
      'Your active reminders are scheduled for other days or future dates. You can view or edit them in Reminders.',
    unscheduledBannerTitle: (count: number) =>
      count === 1
        ? '1 saved reminder has no date yet'
        : `${count} saved reminders have no date yet`,
    unscheduledBannerBody:
      'Its medicine details are kept intact. Review and choose a date before Dawa Dost schedules future occurrences.',
    reviewInRemindersBtn: 'Review in Reminders',
    emptyBody:
      'Add your first medicine reminder by speaking or typing the medicine name, dose, and time from your instructions.',
    showDemoReminders: 'Show demo reminders',
    openReminderAction: 'Open reminder →',
    previewEmptyState: 'Preview empty state',
    demoAudioNoteOn:
      'Plays the reminder prompt aloud when spoken prompts are on (no microphone used).',
    demoAudioNoteMuted:
      'Spoken prompts are muted in Settings; prompt opens without audio.',
  },
  addMethod: {
    backAria: 'Back to Today',
    heading: 'How would you like to add this reminder?',
    subtitle:
      'Enter the medicine name, dose, and reminder time exactly as given by your healthcare professional or written on your medicine instructions.',
    optionsAria: 'Choose input method',
    speakTitle: 'Speak details',
    speakDesc:
      'Say the medicine name, dose, and time aloud (microphone stays off until you confirm next)',
    typeTitle: 'Type details',
    typeDesc: 'Fill in the form fields using your keyboard',
    selectedTag: 'Selected',
    reassuranceNote:
      'You can review, edit, or switch to typing at any step before saving. Dawa Dost only reminds you of what you enter.',
  },
  addType: {
    backToVoiceAria: 'Back to voice capture',
    backToMethodAria: 'Back to input method',
    heading: 'Type reminder details',
    subtitle:
      'Enter the medicine name, dose, and reminder time exactly as given by your healthcare professional or written in your instructions.',
    voiceFallbackNotice:
      'Switched from voice capture. Any details already captured are kept below so you can edit them or fill in the rest.',
    medicineLabel: 'Medicine name (required)',
    medicinePlaceholder: 'Write the medicine name from your instructions',
    medicineMissingError: 'Please enter the medicine name exactly as written.',
    doseLabel: 'Dose text (required)',
    dosePlaceholder: 'Write the exact dose from your instructions',
    doseHint:
      'Entered exactly as you type it—Dawa Dost never autocorrects or suggests doses.',
    doseMissingError:
      'Please enter the exact dose from your healthcare professional or instructions.',
    timeLabel: 'Reminder time (required)',
    timeHint: 'Choose the exact reminder time in hours and minutes.',
    timeUnclearError: (spoken: string) =>
      `Voice heard “${spoken}”. Please choose an exact reminder time.`,
    timeMissingError: 'Please choose a reminder time before continuing.',
    timeInvalidError: 'Please enter a valid reminder time in HH:MM format.',
    onceDateLabel: 'Reminder date (required)',
    startDateLabel: 'Start date (required)',
    onceDateHint:
      'Choose the exact local calendar date. Nothing is moved to another day automatically.',
    startDateHint:
      'Choose the local start date when this repeating reminder should begin.',
    dateMissingError: 'Please choose a calendar date before continuing.',
    dateInvalidError: 'Please choose a valid calendar date.',
    datePastError: (todayDisplay: string) =>
      `That date is in the past. Choose today (${todayDisplay}) or a future date.`,
    timePastForDateError: (nowDisplay: string) =>
      `That time has already passed today (${nowDisplay}). Choose a later time today, or pick a future date yourself.`,
    continueToReview: 'Continue to review',
    switchToVoice: 'Switch to speaking instead',
  },
  addVoice: {
    backToMethodAria: 'Back to input method',
    guidedAria: 'Guided voice fields',
    progressAria: 'Voice entry progress',
    promptAria: 'Voice capture prompt',
    reviewAria: 'Review recognized transcript',
    fieldOf: (step: number, total: number) => `Voice field ${step} of ${total}:`,
    switchVoiceLangAria: 'Switch interface and requested speech language between English and Hindi',
    requestedLocale: (locale: string, isHindi: boolean) =>
      isHindi
        ? `Requested speech: हिन्दी (${locale})`
        : `Requested speech: English (${locale})`,
    browserSpeechNote:
      'Uses your browser’s speech recognition for English (en-IN) or Hindi (hi-IN) where supported—this does not cover every Indian language or accent variation. Audio may be sent to your browser or OS speech service. The original transcript stays visible; clear times and complete breakfast/lunch/dinner counts may be formatted for review.',
    languageChooserLabel: 'Speech input language:',
    englishOption: 'English (en-IN)',
    hindiOption: 'हिन्दी (hi-IN)',
    switchToOtherLangBtn: (isHindi: boolean): string =>
      isHindi ? 'Switch speech to English (en-IN)' : 'Switch speech to हिन्दी (hi-IN)',
    confidenceReportedLabel: (pct: number) => `Browser confidence: ${pct}%`,
    lowConfidenceTitle: 'I didn’t catch that clearly — please review carefully',
    lowConfidenceBody:
      'The browser reported low confidence for this speech capture. Check the recognized words below, edit if needed, retry this field, choose a supported language, or type instead.',
    editTranscriptLabel: (fieldLabel: string) =>
      `Edit ${fieldLabel.toLowerCase()} before continuing (optional)`,
    editTranscriptHint:
      'Kept exactly as returned, including any English/Hindi mix. Editing changes only what you review next.',
    editTranscriptEmptyError:
      'Please enter or retry this field before continuing, or tap Type this instead.',
    permissionIntro: {
      sectionAria: 'Microphone access explanation',
      badge: 'Before we listen',
      heading: 'Microphone is used only after you start voice entry',
      micRuleBody:
        'Your microphone stays off until you explicitly start voice entry—nothing listens on page load. Your browser will ask for microphone permission only after you select “Continue with voice.”',
      processingHeading: 'How speech processing works',
      processingBody: (locale: string) =>
        `Voice entry uses your browser’s built-in speech recognition (${locale}). Depending on your browser or device, spoken audio may be sent to your browser or operating-system speech service for transcription—Dawa Dost cannot guarantee audio stays only on this device.`,
      reviewAndStorageBody:
        'Dawa Dost does not record or store raw audio. Any recognized text stays visible on screen for you to review and edit before it becomes a reminder.',
      alreadyBlockedNotice:
        'Browser settings show microphone access is blocked right now. Selecting “Continue with voice” lets you re-check or open recovery guidance, or you can select “Type instead” right away.',
      continueWithVoiceBtn: 'Continue with voice',
      typeInsteadBtn: 'Type instead',
    },
    steps: {
      medicineName: {
        shortLabel: 'Medicine name',
        prompt: 'Say the medicine name exactly as written.',
        example: 'For example: “Metformin 500 mg”',
        confirmLabel: 'Use medicine name & continue',
      },
      doseText: {
        shortLabel: 'Dose',
        prompt:
          'Say the dose exactly as prescribed or written in your instructions.',
        example: 'For example: “1 tablet after breakfast”',
        confirmLabel: 'Use dose & continue',
      },
      scheduledTimeText: {
        shortLabel: 'Reminder time',
        prompt: 'What time should the reminder be?',
        example: 'For example: “8:00 AM” or “1:30 PM”',
        confirmLabel: 'Use time & continue',
      },
      repeat: {
        shortLabel: 'Repeat',
        prompt:
          'How often should this reminder repeat, according to the instructions?',
        example:
          'For example: “Once”, “Every day”, “Selected days of the week”, or “Monday and Wednesday”',
        confirmLabel: 'Use repeat & continue',
      },
      scheduledDate: {
        shortLabel: 'Date',
        prompt: 'What date should this reminder be? (Or choose it below)',
        promptOnce:
          'What calendar date should this reminder be? (Or pick it below)',
        promptRecurring:
          'What start date should this repeating schedule begin on? (Or pick it below)',
        example: 'For example: “Today”, “Tomorrow”, or “December 5”',
        confirmLabel: 'Review & confirm details',
      },
    },
    dateStep: {
      orPickHint:
        'Speak a clear date above, or pick the exact date directly with the date picker below.',
      pickerCardTitle: 'Choose date directly',
      usePickedDateBtn: 'Review & confirm details',
      unmatchedDateTitle: 'Could not match an unambiguous calendar date',
      unmatchedDateBody:
        'Dawa Dost never guesses vague dates or moves reminders silently. Pick the exact local date with the date picker below, or try speaking again.',
      pastDateWarning:
        'That date or time is in the past. Nothing was shifted to tomorrow—choose a valid local date below or retry.',
      matchedDatePrefix: 'Chosen schedule date',
    },
    repeatStep: {
      supportedHint:
        'Supported choices: Once, Every day, or Selected days of the week. Or choose a pattern directly below instead.',
      chooseManualBtn: 'Choose pattern manually',
      matchedHeading: 'Repeat pattern to confirm',
      matchedConfirmNote:
        'Confirm the chosen repeat pattern below before continuing, or change your selection.',
      selectDaysPromptNote:
        'Select the exact days of the week below before continuing.',
      unmatchedTitle: 'That didn’t match a supported repeat choice',
      unmatchedBody:
        'Dawa Dost supports only Once, Every day, or Selected days of the week, and never guesses or converts ambiguous instructions. Choose a supported pattern below only if it matches your exact instructions, retry speaking, or tap Type this instead. Do not save an approximated schedule.',
      selectPatternError:
        'Please confirm Once, Every day, or Selected days of the week below, retry, or tap Type this instead.',
    },
    listening: 'Listening…',
    tapMicToSpeak: 'Tap microphone to speak',
    stopListeningAria: (fieldLabel: string) =>
      `Stop listening for ${fieldLabel}`,
    startListeningAria: (fieldLabel: string) =>
      `Tap microphone to speak ${fieldLabel}`,
    hearPrompt: 'Hear guidance',
    stopPrompt: 'Stop audio',
    muteAudio: 'Mute',
    unmuteAudio: 'Unmute',
    spokenPromptsOff: 'Spoken prompts muted',
    guidanceAudioHint:
      'Audio reads step guidance only (microphone stays off until tapped).',
    speechUnavailableNotice:
      'Audio playback is unavailable in this browser. Step instructions stay visible above.',
    hearingPrefix: 'Hearing:',
    stopListening: 'Stop listening',
    readyHint:
      'Nothing is saved automatically. You will review the exact words returned by your browser.',
    recognizedTag: (fieldLabel: string) =>
      `RECOGNIZED TRANSCRIPT • ${fieldLabel.toUpperCase()}`,
    recognizedIntro: 'Recognized words (kept verbatim as returned):',
    recognizedNote:
      'The original words stay above. Clear clock times and complete breakfast/lunch/dinner counts may be formatted below. Check every formatted value against the original instructions; unclear details are never guessed.',
    structuredDoseFormatNote: (value: string) =>
      `${value} is arranged in breakfast–lunch–dinner order. Check it against the original words above before continuing.`,
    timeFieldHint:
      'A clear clock time is filled in automatically. If the words are unclear, choose the exact time here.',
    retryField: 'Retry this field',
    typeInstead: 'Type this instead',
    unsupportedHeading: 'Voice input isn’t supported on this browser',
    unsupportedBody:
      'This browser does not support speech recognition right now, and your microphone was not started. To continue, tap “Type details instead” below to fill in the medicine name, dose, and reminder time using the form.',
    unavailableFallbackTitle: 'I didn’t catch that clearly',
    unavailableFallbackBody:
      'Nothing was filled in automatically, and your earlier fields are preserved. Retry this field, switch between English and Hindi, or type this instead.',
    tryMicAgain: 'Try microphone again',
    trySpeakingAgain: 'Retry this field',
    typeDetailsInstead: 'Type details instead',
    errors: {
      'mic-denied': {
        title: 'Microphone access is turned off',
        message:
          'Microphone permission was denied or blocked, so voice capture cannot start and no audio was recorded. Any earlier fields are preserved—tap “Type this instead” below to continue typing, or allow microphone access in your browser settings and try again.',
      },
      'no-speech': {
        title: 'I didn’t catch that',
        message:
          'No clear speech came through, so nothing was filled in or guessed. Your earlier fields are still kept—retry this field, choose a supported speech language, or type this instead.',
      },
      'audio-capture': {
        title: 'Microphone could not capture audio',
        message:
          'Please check that a microphone is connected and not in use by another app, then retry this field or type this instead.',
      },
      network: {
        title: 'Speech recognition is unavailable right now',
        message:
          'Your browser’s speech service could not connect. Nothing was filled in and earlier fields remain saved—retry this field or type this instead.',
      },
      'language-not-supported': {
        title: 'Selected speech language isn’t supported here',
        message:
          'This browser does not support speech recognition for the currently requested language right now. Your entered fields are preserved—choose another supported language below or type this instead.',
      },
      default: {
        title: 'I didn’t catch that clearly',
        message:
          'Nothing was filled in automatically and your earlier fields remain saved. Retry this field, choose a supported speech language, or type this instead.',
      },
    } satisfies Record<
      | 'mic-denied'
      | 'no-speech'
      | 'audio-capture'
      | 'network'
      | 'language-not-supported'
      | 'default',
      { title: string; message: string }
    >,
  },
  addReview: {
    backToPreviousAria: 'Back to previous screen',
    backToVoiceAria: 'Back to voice capture',
    backToTypedAria: 'Back to typed details',
    heading: 'Review & confirm',
    userProvidedBadge: 'User-provided',
    subtitle:
      'Check the details below. Every field comes only from what you entered.',
    summaryAria: 'Read-back confirmation summary',
    heardSummary: (
      medicine: string,
      dose: string,
      date: string,
      time: string,
      repeat: string,
    ) => `“I heard ${medicine}, ${dose}, on ${date} at ${time} (${repeat}). Is that correct?”`,
    heardSpoken: (
      medicine: string,
      dose: string,
      date: string,
      time: string,
      repeat: string,
    ) => `I heard ${medicine}, ${dose}, on ${date}, at ${time}, ${repeat}. Is that correct?`,
    missingMedicineBracket: '[medicine name]',
    missingDoseBracket: '[dose]',
    missingDateBracket: '[date]',
    missingTimeBracket: '[time]',
    missingRepeatBracket: '[repeat schedule]',
    missingMedicineSpoken: 'missing medicine name',
    missingDoseSpoken: 'missing dose',
    missingDateSpoken: 'missing date',
    missingTimeSpoken: 'missing time',
    missingRepeatSpoken: 'missing repeat schedule',
    dateBadgeLabel: 'Date',
    startDateBadgeLabel: 'Starts',
    legacyDateNotice:
      'This saved reminder has no date yet. All existing details are kept intact below—choose a schedule date before future occurrences run.',
    readAloudOff: 'Read details aloud (Muted)',
    stopReading: 'Stop audio',
    readAloud: 'Read details aloud',
    muteAudio: 'Mute',
    unmuteAudio: 'Unmute prompts',
    readingAloudStatus: 'Reading details aloud…',
    readAloudHint:
      'Tapping reads the exact summary above aloud without altering any details.',
    spokenPromptsOffNotice: 'Spoken prompts are muted in Settings.',
    speechUnsupportedNotice:
      'Speech output is unavailable in this browser; full text stays visible above.',
    speechStartErrorNotice:
      'Speech output could not play right now; full text stays visible above.',
    medicineLabel: 'Medicine name (required)',
    medicinePlaceholder: 'Enter exact medicine name',
    medicineMissingError: 'Please enter the medicine name from your instructions.',
    doseLabel: 'Dose text (required)',
    dosePlaceholder: 'Enter exact dose text',
    doseHint:
      'Kept exactly as you enter it—Dawa Dost never alters prescribed details.',
    doseMissingError:
      'Please enter the exact dose as written on your prescription or strip.',
    timeLabel: 'Reminder time (required)',
    timeUnclearError: (spoken: string) =>
      `Voice heard “${spoken}”. Please choose the exact time with the time control.`,
    timeMissingError: 'Please choose a reminder time before confirming.',
    editDetails: 'Edit details',
    confirmAndSave: 'Confirm and save',
    editingPausedNotice:
      'This reminder is currently paused. Saving changes keeps it paused until you resume it in Reminders.',
    editingScheduleChangeNotice:
      'Changing the date, time, or repeat pattern recalculates future occurrences only and asks for confirmation before applying. Past history keeps its original details and responses.',
    confirmEditDialogTitle: 'Apply schedule changes to future reminders?',
    confirmEditDialogDesc:
      'Updating the date, time, or repeat pattern affects future reminders for this schedule. Past occurrence history stays unchanged with its original details.',
    confirmEditPendingLine: (count: number) =>
      count === 1
        ? '1 pending upcoming occurrence will be recalculated from the edited schedule.'
        : `${count} pending upcoming occurrences will be recalculated from the edited schedule.`,
    confirmEditSnoozedLine: (date: string, originalTime: string, snoozedTime: string) =>
      `Pending snoozed reminder on ${date} (scheduled ${originalTime}, deferred to ${snoozedTime}) will be replaced by the updated schedule.`,
    confirmEditHistoryPreservedLine: (count: number) =>
      count === 0
        ? 'No past history entries are changed.'
        : count === 1
          ? '1 past occurrence record stays preserved exactly as recorded.'
          : `${count} past occurrence records stay preserved exactly as recorded.`,
    confirmEditPausedKeptLine:
      'This reminder stays paused—no future occurrences will trigger unless you resume it.',
    confirmEditApplyBtn: 'Save schedule changes',
  },
  reminderSaved: {
    sectionAria: 'Reminder saved confirmation',
    cardAria: 'Saved reminder details',
    heading: 'Reminder saved',
    updatedHeading: 'Reminder updated',
    sessionOnlyHeading: 'Kept for this session only',
    sessionOnlyUpdatedHeading: 'Updated for this session only',
    savedBanner: (medicine: string) => `${medicine} saved on this device.`,
    updatedBanner: (medicine: string) =>
      `Changes to ${medicine} saved on this device.`,
    sessionOnlyBanner: (medicine: string) =>
      `${medicine} was NOT saved to browser storage — kept in memory for this session only. Changes may be lost when the page closes.`,
    sessionOnlyUpdatedBanner: (medicine: string) =>
      `Changes to ${medicine} were NOT saved to browser storage — kept in memory for this session only. Changes may be lost when the page closes.`,
    subtitleSaved:
      'This demo saves your reminder details locally in this browser. You will see it in Today’s routine.',
    subtitlePaused:
      'Your changes are saved locally in this browser. This reminder stays paused until you resume it in Reminders.',
    subtitleSessionOnlyUnavailable:
      'Browser storage is unavailable right now. This reminder works while this tab stays open, but changes may be lost when the page closes.',
    subtitleSessionOnlyFull:
      'Browser storage is full, so this reminder could not be written. It stays in memory while this tab is open and may be lost when the page closes.',
    subtitleSessionOnlyCorrupt:
      'Existing unreadable browser data was left untouched, so this reminder stays in memory for this session only and may be lost when the page closes.',
    subtitleEmpty:
      'This demo saves your reminder details locally in this browser. Add a reminder to see its saved details here.',
    demoTag: 'DEMO EXAMPLE • UPDATED IN BROWSER',
    userTag: 'USER-PROVIDED DETAILS',
    userSessionOnlyTag: 'SESSION MEMORY ONLY • NOT SAVED TO BROWSER',
    repeatFieldLabel: 'Repeat',
    dateFieldLabel: 'Date',
    startDateFieldLabel: 'Start date',
    emptyTitle: 'No newly saved reminder in this session',
    emptyBody:
      'Choose “Add another reminder” below to enter and confirm a new medicine reminder.',
    addAnother: 'Add another reminder',
  },
  reminderDue: {
    emptyAria: 'No reminders available',
    cardAria: 'In-app reminder prompt',
    noRemindersHeading: 'No reminders to open yet',
    noRemindersBody:
      'Add a medicine reminder first so you can test the in-app reminder prompt here.',
    backToTodayLabel: 'Back to Today',
    demoBadge: 'Demo reminder',
    inAppBadge: 'In-app reminder',
    promptQuestion: (medicine: string) =>
      `It’s time for ${medicine}. Have you taken it?`,
    promptQuestionHidden:
      'It’s time for your scheduled reminder. Have you taken it?',
    sourceSubline: (source: string) =>
      `In-app prompt while this browser tab is open • ${source}`,
    enteredDoseHeading: 'ENTERED DOSE',
    sampleDoseHeading: 'SAMPLE DOSE • DEMO DATA',
    sampleTimeBadge: (time: string) => `Sample time • ${time}`,
    takenBtn: 'Taken',
    remindLaterBtn: 'Remind me later',
    editReminderLink: 'Edit reminder',
    hearPromptBtn: 'Hear prompt',
    stopAudioBtn: 'Stop audio',
    muteBtn: 'Mute',
    unmuteBtn: 'Unmute prompts',
    speakingNowLabel: 'Speaking reminder prompt…',
    audioClarification:
      'Plays prompt aloud cleanly (microphone stays off; no audio recorded).',
    mutedNotice: 'Spoken prompts are muted in Settings.',
    speechUnavailableNotice:
      'Speech output is unavailable in this browser. Full reminder details stay visible above.',
    voiceResponseAria: 'Respond by voice',
    sayResponseBtn: 'Say a response',
    voiceCommandsHint: (locale: string) =>
      `Say “Taken” or “Remind me later” (${locale}). Microphone stays off until tapped; your browser’s speech recognition handles transcription (audio may be sent to browser/OS services), and Dawa Dost stores no raw audio.`,
    voiceMicDeniedMessage:
      'Microphone access is turned off in your browser. Allow permission in browser settings and retry, or respond with the Taken or Remind me later buttons below.',
    voiceListeningHeading: 'Listening for your response…',
    voiceListeningHint: 'Say “Taken” or “Remind me later”, or tap Cancel.',
    voiceInterimPrefix: 'Hearing:',
    voiceCancelBtn: 'Cancel',
    voiceTryAgainBtn: 'Try again',
    voiceUseButtonsInstead: 'Or choose a button below.',
    voiceHeardLabel: (transcript: string) => `Heard: “${transcript}”`,
    voiceConfirmTakenTitle: (medicine: string) =>
      `Confirm: mark ${medicine} as Taken?`,
    voiceConfirmTakenHint:
      'Nothing has changed yet. Confirm below to record your response.',
    voiceConfirmTakenBtn: 'Confirm “Taken”',
    voiceConfirmLaterTitle: (medicine: string) =>
      `Confirm: remind later for ${medicine}?`,
    voiceConfirmLaterHint:
      'Opens the time chooser next so you can pick the new reminder time yourself. No delay is chosen automatically.',
    voiceConfirmLaterBtn: 'Confirm “Remind me later”',
    voiceLowConfidenceNote: (pct: number) =>
      `Browser reported low speech confidence (${pct}%). Confirm only if this matches what you meant.`,
    voiceUnclearHeading: 'I didn’t catch that clearly',
    voiceUnclearBody:
      'Say “Taken” or “Remind me later”, retry, switch app language if needed, or tap a button below. Reminder status was not changed.',
    voiceUnsupportedTitle: 'Voice responses aren’t supported in this browser',
    voiceUnsupportedBody:
      'Your browser does not support voice input here. Please use the Taken or Remind me later buttons below.',
  },
  takenResponse: {
    notFoundAria: 'Reminder not found',
    notFoundHeading: 'Reminder not found',
    notFoundBody:
      'We couldn’t match that reminder on this device. No reminder status was changed.',
    recordedAria: 'Response recorded confirmation',
    recordedHeading: 'Response recorded',
    sessionOnlyHeading: 'Recorded for this session only',
    recordedSubline: (medicine: string) =>
      `${medicine} was marked as Taken based only on your tap (user-reported response).`,
    detailsAria: 'Recorded response details',
    medicineField: 'Medicine',
    occurrenceDateField: 'Occurrence date',
    scheduledTimeField: 'Scheduled time',
    recordedAtField: 'Response recorded at',
    justNow: 'Just now',
    recordedFromField: 'Recorded from',
    recordedFromValue: 'User tap on “Taken” (reflects your tap in this app)',
    demoNote:
      'Today shows this reminder as Taken based only on your tap. It does not prove ingestion.',
    sessionOnlyNote:
      'Browser storage did not save this change. “Taken” is kept in memory for this session only and may be lost when the page closes.',
  },
  remindLater: {
    notFoundHeading: 'Reminder not found',
    notFoundBody:
      'We could not match that reminder in this browser. No reminder time or status was changed.',
    backToReminderAria: 'Back to reminder due',
    badgeLabel: 'Remind me later',
    chooserHeading: 'Choose a new reminder time',
    chooserSubtitle:
      'Pick a later time today or a future date, then confirm to move only this occurrence.',
    selectedReminderAria: 'Selected reminder',
    scheduledSectionLabel: 'Scheduled reminder',
    currentlyDeferred: (time: string) => `Currently deferred until ${time}`,
    healthcareInstructionNote:
      'Choose a time that follows your healthcare professional’s instructions.',
    newDateLabel: 'New reminder date',
    newDateHint: 'Keep today for later today, or choose a future date.',
    datePastError: 'Please choose today or a future local date.',
    newTimeLabel: 'New reminder time',
    newTimeHint:
      'Enter a time later than the selected moment. Nothing is preselected.',
    overlapWarning: (dateDisplay: string, timeDisplay: string) =>
      `Another reminder is already scheduled for ${dateDisplay} at ${timeDisplay}. Confirming keeps both reminders separate on Today without deleting or merging either one.`,
    timeEmptyError: 'Please choose a new reminder time before confirming.',
    timePastError: (nowTime: string) =>
      `Please choose a time later than ${nowTime} for today.`,
    readyPreview: (medicine: string, newTime: string) =>
      `Ready to defer ${medicine} until ${newTime} once you confirm below.`,
    confirmNewTime: 'Confirm new time',
    cancelAndGoBack: 'Cancel and go back',
    confirmedHeading: 'Reminder updated',
    confirmedSessionOnlyHeading: 'Deferred for this session only',
    confirmedSubline: (medicine: string, time: string) =>
      `${medicine} will remind you again at ${time}.`,
    detailsAria: 'Updated reminder details',
    detailsLabel: 'Deferral details',
    doseTextField: 'Dose text',
    occurrenceDateField: 'Occurrence date',
    newTimeField: 'New reminder time',
    originalTimeField: 'Original scheduled time',
    responseRecordedField: 'Response recorded',
    responseRecordedVal: (time: string) => `Remind me later (at ${time})`,
    savedNote: (time: string) =>
      `Saved in this browser. Today shows this reminder as deferred until ${time}; it is not marked as Taken.`,
    sessionOnlyNote: (time: string) =>
      `Not written to browser storage. Today shows this reminder as deferred until ${time} in memory for this session only; changes may be lost when the page closes.`,
    scheduleUnchangedNote: (time: string) =>
      `Only this occurrence was moved. Your repeating schedule stays at ${time}.`,
  },
  family: {
    heading: 'Family caregiver view',
    demoDeviceBadge: 'Demo on this device',
    subtitleWithMember: (name: string) =>
      `Today’s reminders and responses recorded in this app for ${name}.`,
    subtitleNoMember:
      'Set up a demo family member profile on this device to view their local routine.',
    demoNotice:
      'Demo on this device: status updates shown here reflect only taps recorded in this browser. Data is not shared or synced with another person, and no external alerts are sent.',
    emptyAria: 'Caregiver empty state',
    noProfileHeading: 'No family profile set up yet',
    noProfileBody:
      'Enter a display name in caregiver setup or add a medicine reminder to preview this device view.',
    allPausedHeading: 'All reminders are paused',
    allPausedBody: (name: string) =>
      `All saved reminders for ${name} are currently paused. Resume one in Reminders, add a new reminder, or update caregiver setup.`,
    otherDaysHeading: 'No reminders scheduled for today',
    otherDaysBody: (name: string) =>
      `Active reminders for ${name} are set for other days of the week. Open Reminders to view or update their schedules.`,
    emptyRemindersHeading: 'No reminders scheduled yet',
    emptyRemindersBody: (name: string) =>
      `Add a medicine reminder for ${name} or open caregiver setup to manage this demo profile on this device.`,
    openCaregiverSetup: 'Open caregiver setup',
    caregiverSetup: 'Caregiver setup',
    summaryAria: 'Caregiver overview summary',
    recordedActivityHeading: (name: string) => `Recorded activity for ${name}`,
    noActiveScheduled: 'No active reminders scheduled for today',
    summaryToday: (total: number) =>
      `${total} ${total === 1 ? 'reminder' : 'reminders'} today`,
    summaryTaken: (count: number) => `${count} reported Taken`,
    summaryUpcoming: (count: number) => `${count} upcoming`,
    summaryDeferred: (count: number) => `${count} remind me later`,
    summaryNoResponse: (count: number) => `${count} no response yet`,
    openToday: 'Open Today',
    listHeading: 'Today’s reminders in time order',
    localRecordNote: 'Local browser record only',
    responses: {
      takenAt: (time: string) =>
        `Person’s reported response: tapped “Taken” at ${time}`,
      takenPlain: 'Person’s reported response: tapped “Taken” in this app',
      snoozedTime: (time: string, tappedAt?: string) =>
        tappedAt
          ? `Selected reminder time: ${time} (tapped at ${tappedAt})`
          : `Selected reminder time: ${time}`,
      snoozedPlain: 'User selected Remind me later',
      upcomingAt: (time: string) =>
        `Scheduled for ${time} • Upcoming reminder`,
      dueUnanswered: (time: string) =>
        `Due since ${time} • No response yet`,
      dueSnoozed: (time: string, originalTime: string) =>
        `Due now (Remind me later ${time} • Originally ${originalTime})`,
      noResponse: 'No response yet',
    },
  },
  remindersList: {
    heading: 'Reminders',
    subtitle:
      'Edit details, pause or resume prompts, or remove reminders stored in this browser.',
    addedByYouHeading: 'Added by you',
    demoExamplesHeading: 'Demo examples',
    countLabel: (count: number) =>
      `${count} ${count === 1 ? 'reminder' : 'reminders'}`,
    editBtn: 'Edit',
    pauseBtn: 'Pause',
    resumeBtn: 'Resume',
    removeBtn: 'Remove',
    emptyAria: 'No reminders yet',
    emptyHeading: 'No reminders yet',
    emptyBody:
      'Add your first medicine reminder by speaking or typing the details from your instructions.',
    removeDialogTitle: 'Remove this reminder?',
    removeDialogBody: (medicine: string) =>
      `This will remove ${medicine} from this device.`,
    keepReminderBtn: 'Keep reminder',
    pausedAnnouncement: (medicine: string) => `${medicine} paused.`,
    resumedAnnouncement: (medicine: string) => `${medicine} resumed.`,
    removedAnnouncement: (medicine: string) =>
      `${medicine} removed from this device.`,
    pausedSessionOnlyAnnouncement: (medicine: string) =>
      `${medicine} paused in memory for this session only — not saved to browser storage (changes may be lost when the page closes).`,
    resumedSessionOnlyAnnouncement: (medicine: string) =>
      `${medicine} resumed in memory for this session only — not saved to browser storage (changes may be lost when the page closes).`,
    removedSessionOnlyAnnouncement: (medicine: string) =>
      `${medicine} removed in memory for this session only — not saved to browser storage (changes may be lost when the page closes).`,
    viewHistoryBtn: 'View history',
  },
  history: {
    backToReminders: 'Back to Reminders',
    heading: 'History',
    localBadge: 'Saved in this browser',
    sessionOnlyBadge: 'Session memory only',
    subtitle:
      'Past reminder occurrences stored locally on this device, grouped by date in reverse chronological order.',
    localTruthNote:
      'All history stays in this browser only and is retained when a repeating schedule is edited or paused. “Taken — reported by the user” reflects only taps made in this app, without adherence scores or medical conclusions.',
    todayWord: 'Today',
    yesterdayWord: 'Yesterday',
    emptyAria: 'No past history yet',
    emptyHeading: 'No past reminder occurrences yet',
    emptyBody:
      'Once a scheduled reminder time passes or you respond with Taken or Remind me later, those entries appear here grouped by date.',
    scheduledTimeLabel: (time: string) => `Scheduled: ${time}`,
    takenReported: 'Taken — reported by the user',
    takenReportedWithTime: (time: string) =>
      `Taken — reported by the user (${time})`,
    remindLaterWithTime: (time: string) => `Remind me later — ${time}`,
    noResponseYet: 'No response yet',
  },
  settings: {
    heading: 'Settings & privacy',
    subtitle:
      'Manage app language, spoken prompts, and demo data on this device.',
    prefsAria: 'App preferences',
    languageLabel: 'App language',
    languageDescEn:
      'English selected — interface labels are in English and voice input requests en-IN.',
    languageDescHi:
      'Hindi selected — interface labels are in Hindi and voice input requests hi-IN.',
    englishBtn: 'English',
    hindiBtn: 'हिन्दी',
    spokenLabel: 'Spoken prompts',
    spokenDesc:
      'Allow spoken guidance in voice entry, reading the review summary aloud, and speaking demo reminder prompts when started explicitly.',
    speechSupportedNote: 'Speech output API is available in this browser.',
    speechUnsupportedNote:
      'Speech output API is unavailable in this browser; full messages stay on screen.',
    notificationsLabel: 'Browser notifications (optional)',
    notificationsDesc:
      'If enabled, shows a neutral browser alert saying only “A Dawa Dost reminder is due” without medicine names or doses (system notifications can still be seen by anyone viewing this screen).',
    notificationsPermissionDefaultNote:
      'Permission is asked only if you switch this on. In-app alerts work either way while this tab is open.',
    notificationsPermissionGrantedOnNote:
      'Permission allowed. Neutral browser alerts (without medicine names or doses) and in-app reminders run while this tab stays open.',
    notificationsPermissionGrantedOffNote:
      'Permission allowed in this browser, currently off. In-app reminder screens still open while this tab is open.',
    notificationsPermissionDeniedNote:
      'Notification permission is blocked in your browser settings. You can allow it there anytime; in-app reminder screens still work while this tab is open.',
    notificationsUnsupportedNote:
      'Browser notifications are unavailable here. In-app reminder screens still open while this tab is open.',
    notificationsBlockedBadge: 'Blocked',
    notificationsUnavailableBadge: 'Unavailable',
    tabOpenLimitHeading: 'How reminder timing works',
    tabOpenLimitBody:
      'Dawa Dost checks your saved local schedule only while this app stays open in a browser tab. Alerts do not fire when the tab or browser is closed.',
    onText: 'On',
    offText: 'Off',
    aboutHeading: 'Demo data on this device',
    aboutBody:
      'Saved prototype data—including the demo family profile, medicine reminders, tapped responses, and language settings—is stored unencrypted in local storage in this browser on this device. Anyone who can access this browser can view it. Dawa Dost has no backend and does not sync saved records (see voice processing details below when using speech input).',
    voicePrivacyHeading: 'Voice input & microphone privacy',
    voicePrivacyMicTitle: 'Microphone permission timing',
    voicePrivacyMicBody:
      'Your microphone never turns on automatically on page load. During voice entry, Dawa Dost shows a short explanation first and triggers browser permission only after you select “Continue with voice” (or tap “Say a response” on a due reminder). Listening stops when you cancel, finish capturing the step, or leave the screen.',
    voicePrivacySpeechTitle: 'Speech processing & storage',
    voicePrivacySpeechBody:
      'Voice features use your browser’s built-in speech recognition API rather than a Dawa Dost voice server. Depending on your browser and operating system, spoken audio may be sent to your browser or OS speech service for transcription—Dawa Dost cannot guarantee on-device-only audio processing. Dawa Dost never records or stores raw audio and keeps recognized text visible for review before saving.',
    voicePrivacyFallbackTitle: 'If voice is blocked or unavailable',
    voicePrivacyFallbackBody:
      'If microphone permission is denied or your browser does not support speech recognition, you can enter and edit all reminder details using the “Type instead” form at any time.',
    voicePrivacyStatusLabel: 'Current browser voice status',
    voiceStatusUnsupported:
      'Speech recognition is unavailable in this browser — typing fallback works anytime.',
    voiceStatusGranted:
      'Speech recognition available • Microphone permission currently allowed',
    voiceStatusDenied:
      'Speech recognition available • Microphone permission blocked (allow in browser settings or type details instead)',
    voiceStatusPrompt:
      'Speech recognition available • Permission requested only after you select Continue with voice',
    voiceStatusUnknown:
      'Speech recognition available • Permission requested only when you select Continue with voice',
    profileStatLabel: 'Demo profile',
    noneSet: 'None set',
    remindersStatLabel: 'Saved reminders',
    spokenStatLabel: 'Spoken prompts',
    resetHeading: 'Reset prototype data',
    resetBody:
      'Remove the local demo profile, saved reminders, and preferences from this browser and return Dawa Dost to its first-use welcome screen.',
    clearBtn: 'Clear demo data from this device',
    clearDialogTitle: 'Clear demo data?',
    clearDialogBody: (memberName: string, count: number) =>
      `This will remove the local demo profile${memberName ? ` (${memberName})` : ''}, ${count} ${count === 1 ? 'reminder' : 'reminders'}, and your saved language or spoken prompt preferences from this browser, then return to the welcome screen.`,
    clearCorruptDialogBody:
      'This removes the unreadable or incompatible saved data currently in this browser so Dawa Dost can start fresh, then return to the welcome screen.',
    clearConfirmBtn: 'Clear demo data',
  },
  notifications: {
    dueBody: 'A Dawa Dost reminder is due',
  },
  welcome: {
    headline: 'A calm voice companion for daily medicine routines.',
    subtitle:
      'Enter your family member’s existing schedule by speaking or typing, and get gentle in-app reminders you can respond to in one tap.',
    chooseLangHeading: 'Choose your preferred language',
    langGroupAria: 'App language',
    englishTitle: 'English',
    englishDesc: 'Voice prompts & labels in clear English',
    hindiTitle: 'हिन्दी (Hindi)',
    hindiDesc: 'Speak & read reminders in Hindi',
    hindiExampleLabel: 'Example Hindi voice prompt',
    hindiExampleQuote: '“सुबह 8 बजे मेटफॉर्मिन 500 एमजी, 1 गोली”',
    switchLaterNote:
      'You can switch between English and Hindi anytime in the header or Settings.',
    continueBtn: 'Continue',
    languageSelectedAnnouncement: 'English selected.',
  },
  caregiverSetup: {
    backAria: 'Back to welcome and language',
    heading: 'Who are you helping today?',
    subtitle:
      'Add a simple display name or nickname for your family member, or skip to use a neutral label.',
    nameLabel: 'Family member display name or nickname (optional)',
    namePlaceholder: 'e.g., Maa, Papa, Dadi, or Sunita',
    nameHint:
      'Optional nickname only — no phone number, address, diagnosis, medical history, or real patient records.',
    quickFillLabel: 'Quick fill:',
    suggestionsAria: 'Quick name suggestions',
    suggestions: ['Maa (Sunita)', 'Papa (Rajesh)', 'Dadi'] as string[],
    storageNoteTitle: 'Demo profile stored on this device',
    storageNoteBody:
      'This prototype saves this demo profile unencrypted in the current browser on this device (anyone using this browser can view it). Nothing is sent to a backend or shared externally.',
    continueBtn: 'Continue to Today',
    skipBtn: 'Skip for now',
    neutralFallbackName: 'Family member',
    chipSelectedAnnouncement: (name: string) => `${name} filled in display name.`,
    orExploreDemo: 'Load demo scenario instead',
  },
  placeholder: {
    screenBadge: (num: number, total: number) =>
      `Screen ${num} of ${total} • Placeholder`,
    alertTitle: 'Foundation screen placeholder',
    alertBody: (title: string) =>
      `Full interactions and screen-specific behaviors for ${title} will be implemented in an upcoming step.`,
    welcomeTitle: 'Welcome and language',
    welcomeSummary:
      'Onboarding intro and English / हिन्दी language selector with Hindi voice-prompt example.',
    welcomePreviewTag: 'FOUNDATION PREVIEW • BILINGUAL TARGET',
    welcomePreviewText:
      'English & हिन्दी language cards with Hindi voice example will live here.',
    continueToSetup: 'Continue to Caregiver setup',
    skipToToday: 'Skip to Today dashboard',
    setupTitle: 'Caregiver setup',
    setupSummary:
      'Optional family member display name entry with quick-fill chips and browser-only demo storage note.',
    setupPreviewTag: 'FOUNDATION PREVIEW • FORM FIELD',
    setupFieldLabel: 'Family member display name (optional)',
    setupFieldHint:
      'Interactive editing and quick-fill chips will be added in the caregiver setup task.',
    continueToToday: 'Continue to Today',
    skipForNow: 'Skip for now',
    actionsAria: 'Placeholder route navigation',
  },
  pwa: {
    offlineBannerTitle: 'You’re offline',
    offlineBannerBody:
      'Saved reminders and typed entry work in this browser; voice input may be unavailable.',
    updateReadyTitle: 'Update available',
    updateReadyBody: 'An updated version of Dawa Dost is ready to load.',
    reloadToUpdateBtn: 'Reload to update',
    addMethodOfflineNotice:
      'You’re offline. Voice entry may not work without a connection — you can use Type details below.',
    addVoiceOfflineNotice:
      'You’re offline. Browser voice recognition may be unavailable without an internet connection. Select Type instead if voice does not start.',
    dueVoiceOfflineNotice:
      'You’re offline — voice response may need a connection. Use Taken or Remind me later below.',
    installAppBtn: 'Install app',
    installSuccessBanner: 'Dawa Dost was installed in this browser.',
    installDismissedBanner:
      'Install prompt dismissed. You can install later from your browser menu if supported.',
    settingsHeading: 'Offline use & install',
    statusOnlinePill: 'Online',
    statusOfflinePill: 'Offline',
    offlineCapabilitiesBody:
      'Only static app files (HTML, styles, icons, and scripts) are cached for offline opening. Saved reminders, medicine names, dose text, transcripts, and profiles stay in browser local storage and are never stored in the service worker cache.',
    closedAppLimitationNote:
      'Reminders and spoken alerts work only while Dawa Dost is open in this browser — not when the app or browser is closed.',
    voiceOfflineSettingsNote:
      'Saved reminders and typed reminder entry work offline, while voice input may require an internet connection.',
    installedStatusNote:
      'Installed app view active — Dawa Dost is running in a standalone window.',
    installAvailableNote:
      'Your browser indicates Dawa Dost can be installed on this device for quick offline access.',
    installGuidanceNote:
      'Direct browser install isn’t available here right now. To install, open your browser’s menu and choose “Install app” or “Add to Home screen” if supported.',
    installCardAria: 'Install Dawa Dost app',
  },
  storage: {
    bannerAria: 'Browser storage notice',
    unavailableTitle: 'Browser storage is unavailable',
    unavailableBody:
      'This browser is blocking or restricting local storage right now. You can keep using Dawa Dost in this tab, but changes stay in memory only and may be lost when the page closes.',
    fullTitle: 'Browser storage is full',
    fullBody:
      'This browser has run out of storage space, so new changes cannot be saved right now. Changes stay in memory for this session only and may be lost when the page closes.',
    corruptJsonTitle: 'Existing browser data could not be read',
    corruptStructureTitle: 'Existing browser data looks damaged',
    unsupportedSchemaTitle: 'Existing data uses a newer or unsupported format',
    partialInvalidTitle: (count: number) =>
      count === 1
        ? '1 saved item could not be read cleanly'
        : `${count} saved items could not be read cleanly`,
    corruptPreservedBody:
      'Dawa Dost left the existing data in this browser untouched instead of overwriting it. You can keep that stored data untouched and use this session in memory, or clear demo data to start fresh.',
    partialPreservedBody: (count: number) =>
      `Readable items remain visible for this session while ${count} unreadable ${count === 1 ? 'entry stays' : 'entries stay'} untouched in browser storage. Changes made now stay in memory only until you clear demo data.`,
    sessionOnlyChangesNote:
      'You have changes from this session in memory that have not been written to browser storage yet and may be lost when the page closes.',
    sessionUntouchedChip:
      'Session memory only • Existing browser data left untouched',
    keepUntouchedBtn: 'Keep existing data untouched',
    keepUntouchedDoneBanner:
      'Kept existing browser data untouched. Changes during this session stay in memory only and may be lost when the page closes.',
    retrySaveBtn: 'Retry save',
    retrySaveSuccessBanner:
      'Changes were saved to browser storage on this device.',
    retrySaveFullBanner:
      'Browser storage is still full. Changes stay in memory for this session only and may be lost when the page closes.',
    retrySaveUnavailableBanner:
      'Browser storage is still unavailable. Changes stay in memory for this session only and may be lost when the page closes.',
    clearCorruptConfirmTitle: 'Clear stored data from this browser?',
    clearCorruptConfirmBody:
      'This removes the unreadable saved data from this browser so Dawa Dost can start fresh on this device. This cannot be undone.',
    clearSuccessBanner: 'Stored data cleared from this browser.',
    settingsCardHeading: 'Browser storage status',
    statusHealthyLabel: 'Available in this browser (schema v1)',
    statusUnavailableLabel: 'Blocked or unavailable — session memory only',
    statusFullLabel: 'Storage full — session memory only',
    statusCorruptLabel:
      'Unreadable data preserved untouched — session memory only',
    settingsHealthyBody:
      'Your local demo profile, reminder schedules, occurrences, and language preferences use one versioned format stored locally in this browser.',
    settingsFallbackBody:
      'While storage is unavailable, full, or holding untouched unreadable data, any changes you make stay in memory for this session only and may be lost when the page closes.',
  },
};

export type Messages = typeof en;

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends (...args: never[]) => unknown
    ? T[K]
    : T[K] extends readonly unknown[]
      ? T[K]
      : T[K] extends Record<string, unknown>
        ? DeepPartial<T[K]>
        : string;
};

/**
 * Natural, clear Devanagari Hindi translations matching the English dictionary.
 * Any omitted key automatically falls back to `en` at resolution time.
 */
export const hi: DeepPartial<Messages> = {
  hideDetails: {
    hideDetailsBtn: 'विवरण छिपाएं',
    showDetailsBtn: 'विवरण दिखाएं',
    hideAriaLabel: 'साझा स्क्रीन के लिए दवा के नाम और खुराक छिपाएं',
    showAriaLabel: 'स्क्रीन पर दवा के नाम और खुराक फिर से दिखाएं',
    maskedMedicine: 'दवा का नाम छिपा है',
    maskedDose: 'खुराक का विवरण छिपा है',
    noticeTitle: 'दवा के नाम और खुराक छिपाए गए हैं',
    noticeBody:
      'तय समय और स्थिति अभी भी दिखते हैं। यह केवल दिखाने की एक सेटिंग है—यह कोई लॉक, एन्क्रिप्शन या डिवाइस उपयोग करने वाले व्यक्ति से सुरक्षा नहीं है।',
    audioHiddenNote:
      'विवरण छिपे होने पर आवाज़ केवल सामान्य संदेश पढ़ती है—दवा का नाम या खुराक ज़ोर से नहीं बोली जाती।',
    settingsLabel: 'साझा स्क्रीन पर विवरण छिपाएं',
    settingsDesc:
      'आज, रिमाइंडर, परिवार और रिमाइंडर संकेत स्क्रीन पर दवा के नाम व खुराक छिपाता है और बोलकर सुनाने में उन्हें शामिल नहीं करता। यह केवल देखने की सेटिंग है—यह ऐप लॉक, एन्क्रिप्शन या इस डिवाइस को चलाने वाले व्यक्ति से सुरक्षा नहीं है।',
  },
  common: {
    brandName: 'Dawa Dost',
    taglineSide: 'आवाज़ साथी',
    taglineFlow: 'आवाज़ दिनचर्या साथी',
    helpingLabel: 'मदद:',
    setProfile: 'प्रोफ़ाइल चुनें',
    onboardingFlow: 'शुरुआती परिचय',
    addReminder: 'रिमाइंडर जोड़ें',
    back: 'वापस',
    cancel: 'रद्द करें',
    closeAndReturn: 'बंद करें और वापस जाएं',
    open: 'खोलें',
    todayLabel: 'आज',
    backToToday: 'आज पर वापस जाएं',
    viewToday: 'आज देखें',
    demoDataShort: 'डेमो डेटा',
    demoExample: 'डेमो उदाहरण',
    demoStorageShort: 'इसी ब्राउज़र में सहेजा गया',
    demoDataBanner: 'डेमो डेटा • केवल इसी ब्राउज़र में सहेजा गया',
    safetyNotice:
      'Dawa Dost एक प्रोटोटाइप रिमाइंडर टूल है, कोई चिकित्सा सेवा नहीं है, और कोई चिकित्सीय सलाह नहीं देता। अपने स्वास्थ्य विशेषज्ञ के निर्देशों का पालन करें।',
    allScreensShow: 'सभी 13 स्क्रीन',
    allScreensHide: 'सभी 13 स्क्रीन छिपाएं',
    stepOf: (current, total) => `चरण ${current} / ${total}`,
    stepBadge: (current, total) => `चरण ${current} / ${total}`,
    loadDemoRoutine: 'डेमो दिनचर्या लोड करें',
    loadDemoScenario: 'डेमो परिदृश्य लोड करें',
    resetDemo: 'डेमो रीसेट करें',
    demoLoadedMessage:
      'केवल नमूना प्रोफ़ाइल और नमूना रिमाइंडर के साथ डेमो परिदृश्य लोड किया गया।',
    demoResetWithUserMessage:
      'डेमो परिदृश्य हटा दिया गया। आपके जोड़े गए रिमाइंडर इसी डिवाइस पर सहेजे हुए हैं।',
    demoResetEmptyMessage: 'डेमो परिदृश्य हटा दिया गया।',
    openReminders: 'रिमाइंडर खोलें',
    skipToContent: 'मुख्य सामग्री पर जाएं',
    safetyNoteAria: 'रिमाइंडर सुरक्षा सूचना',
    dismiss: 'बंद करें',
    formErrorSummary: 'आगे बढ़ने से पहले चिह्नित जानकारी जाँचें।',
  },
  nav: {
    primaryAria: 'मुख्य नेविगेशन',
    sideBarAria: 'ऐप साइडबार',
    bottomAria: 'नीचे का नेविगेशन',
    footerAria: 'सुरक्षा सूचना और डेमो जानकारी',
    allScreensAria: 'सभी 13 स्क्रीन निर्देशिका',
    today: 'आज',
    reminders: 'रिमाइंडर',
    family: 'परिवार',
    settings: 'सेटिंग्स',
    switchLangAria: 'अंग्रेज़ी और हिन्दी के बीच भाषा बदलें',
    changeMemberTitle: 'परिवार के सदस्य बदलें',
  },
  status: {
    taken: 'लिया गया',
    upcoming: 'आगामी',
    due: 'समय हो गया',
    no_response: 'अभी कोई जवाब नहीं',
    snoozed: 'बाद में याद दिलाएं',
    active: 'सक्रिय',
    paused: 'रुका हुआ',
    demo: 'डेमो डेटा',
  },
  timeGroups: {
    morning: 'सुबह',
    afternoon: 'दोपहर',
    evening: 'शाम',
  },
  greetings: {
    morning: 'सुप्रभात',
    afternoon: 'नमस्कार',
    evening: 'शुभ संध्या',
  },
  sourceLabels: {
    enteredByYou: 'आपने दर्ज किया',
    enteredByVoice: 'आवाज़ से दर्ज',
    demoSample: 'डेमो उदाहरण • नमूना समय-सारिणी',
  },
  reminderCard: {
    tappedTakenAt: (time) =>
      `${time} पर “लिया गया” टैप किया (उपयोगकर्ता द्वारा दर्ज)`,
    deferredUntil: (time) => `${time} तक टाला गया`,
    deferredOriginal: (deferred, original) =>
      `${deferred} तक टाला गया • मूल समय ${original}`,
    waitingTap: 'ऐप में टैप की प्रतीक्षा है',
    noResponseYetNote: 'अभी कोई जवाब नहीं',
    dueSnoozedNote: (snoozedDisplay, originalDisplay) =>
      `बाद में याद दिलाने का समय (${snoozedDisplay}) हो गया • मूल समय ${originalDisplay}`,
    overlapSnoozeNote:
      'आज किसी अन्य रिमाइंडर के समय से मेल खाता है — दोनों रिमाइंडर अलग-अलग रहेंगे।',
    sampleTimeLabel: (time) => `नमूना समय • ${time}`,
    onceDateLabel: (date) => `तारीख़: ${date}`,
    startDateLabel: (date) => `शुरुआत: ${date}`,
    occurrenceDateLabel: (date) => `निर्धारित दिन: ${date}`,
    missingDateBadge: 'तारीख़ तय नहीं है',
    missingDateHint:
      'इस रिमाइंडर में अभी तारीख़ सहेजी नहीं गई है। आगे के रिमाइंडर चलाने से पहले शेड्यूल जाँचें।',
    reviewScheduleBtn: 'शेड्यूल जाँचें',
    upcomingOccurrencesHeading: (count) => `आगामी अवसर (${count})`,
    pastHistoryHeading: (count) => `जवाब रिकॉर्ड (${count})`,
    noUpcomingPaused: 'रिमाइंडर रुका हुआ होने पर आगे के अवसर बंद रहते हैं।',
    showAllOccurrences: (count) => `सभी दिखाएं (${count})`,
    showFewerOccurrences: 'कम दिखाएं',
  },
  repeat: {
    fieldLabel: 'दोहराव (आवश्यक)',
    instructionNote:
      'अपने स्वास्थ्य विशेषज्ञ द्वारा दी गई समय-सारिणी के अनुसार ही दोहराव चुनें।',
    multipleTimesNote:
      'यदि दिन में एक से अधिक समय पर दवा लेनी हो, तो हर समय के लिए अलग रिमाइंडर बनाएं।',
    once: 'एक बार',
    onceDesc: 'बिना दोहराव के केवल एक बार याद दिलाएं',
    everyDay: 'हर दिन',
    everyDayDesc: 'हर दिन इसी समय दोहराएं',
    selectedDays: 'सप्ताह के चुने हुए दिन',
    selectedDaysDesc: 'सप्ताह के निश्चित दिन चुनें',
    daysGroupLabel: 'सप्ताह के दिन चुनें',
    selectedDaysSummary: (daysList) => `चुने हुए दिन: ${daysList}`,
    summaryBadgeLabel: 'दोहराव',
    missingRepeatError:
      'कृपया एक बार, हर दिन, या सप्ताह के चुने हुए दिन में से एक विकल्प चुनें।',
    missingDaysError: 'कृपया सप्ताह का कम से कम एक दिन चुनें।',
    weekdays: {
      mon: { short: 'सोम', full: 'सोमवार' },
      tue: { short: 'मंगल', full: 'मंगलवार' },
      wed: { short: 'बुध', full: 'बुधवार' },
      thu: { short: 'गुरु', full: 'गुरुवार' },
      fri: { short: 'शुक्र', full: 'शुक्रवार' },
      sat: { short: 'शनि', full: 'शनिवार' },
      sun: { short: 'रवि', full: 'रविवार' },
    },
  },
  today: {
    routineForMember: (name) => `${name} के लिए आज की दिनचर्या, आपने दर्ज की।`,
    demoProfileSubline: (name) =>
      `डेमो प्रोफ़ाइल: ${name} • केवल इस डिवाइस पर काल्पनिक नमूना डेटा`,
    routineWaitingSetup:
      'इस डिवाइस पर आज की दिनचर्या, प्रोफ़ाइल सेटअप की प्रतीक्षा है।',
    summaryHeading: 'आज की दिनचर्या',
    summaryAria: 'आज की दिनचर्या का सारांश',
    addAria: 'नया रिमाइंडर जोड़ें',
    emptyAria: 'कोई रिमाइंडर नहीं स्थिति',
    noActiveScheduled: 'आज के लिए कोई सक्रिय रिमाइंडर तय नहीं है',
    summaryScheduled: (total) => `${total} रिमाइंडर तय`,
    summaryTaken: (count) => `${count} “लिया गया” टैप`,
    summaryDue: (count) => `${count} समय पर (देय)`,
    summaryUpcoming: (count) => `${count} आगामी`,
    summaryDeferred: (count) => `${count} बाद के लिए टाले गए`,
    summaryNoResponse: (count) => `${count} अभी कोई जवाब नहीं`,
    dueTodayHeading: (count) => `आज के देय रिमाइंडर (${count})`,
    dueTodaySubtitle:
      'इन रिमाइंडर का आज तय या टाला गया समय हो गया है। जवाब देने के लिए कोई भी एक खोलें।',
    dueAlertBanner: (count) =>
      count === 1
        ? 'आज 1 रिमाइंडर समय पर है।'
        : `आज ${count} रिमाइंडर समय पर हैं।`,
    dueAlertChooseLink: 'आज पर चुनें →',
    tryDemoCta: 'अभी डेमो रिमाइंडर आज़माएं',
    allPausedHeading: 'सभी रिमाइंडर रुके हुए हैं',
    emptyHeading: 'अभी कोई रिमाइंडर नहीं है',
    otherDaysHeading: 'आज के लिए कोई रिमाइंडर तय नहीं है',
    allPausedBody:
      'रिमाइंडर टैब में किसी रिमाइंडर को फिर से शुरू करें, या आज के लिए नया रिमाइंडर जोड़ें।',
    otherDaysBody:
      'आपके सक्रिय रिमाइंडर सप्ताह के अन्य दिनों या आने वाली तारीख़ों के लिए तय हैं। आप उन्हें रिमाइंडर टैब में देख या बदल सकते हैं।',
    unscheduledBannerTitle: (count) =>
      count === 1
        ? '1 सहेजे गए रिमाइंडर में अभी तारीख़ दर्ज नहीं है'
        : `${count} सहेजे गए रिमाइंडर में अभी तारीख़ दर्ज नहीं है`,
    unscheduledBannerBody:
      'दवा के विवरण बिना बदले रखे गए हैं। आगे के रिमाइंडर बनने से पहले कृपया तारीख़ चुनकर शेड्यूल की पुष्टि करें।',
    reviewInRemindersBtn: 'रिमाइंडर में जाँचें',
    emptyBody:
      'अपने निर्देशों से दवा का नाम, खुराक और समय बोलकर या लिखकर अपना पहला रिमाइंडर जोड़ें।',
    showDemoReminders: 'डेमो रिमाइंडर दिखाएं',
    openReminderAction: 'रिमाइंडर खोलें →',
    previewEmptyState: 'खाली स्थिति देखें',
    demoAudioNoteOn:
      'बोलकर संकेत चालू होने पर यह रिमाइंडर संदेश पढ़कर सुनाएगा (माइक्रोफ़ोन बंद रहता है)।',
    demoAudioNoteMuted:
      'सेटिंग्स में बोलकर संकेत म्यूट हैं; रिमाइंडर बिना आवाज़ के खुलेगा।',
  },
  addMethod: {
    backAria: 'आज पर वापस जाएं',
    heading: 'आप यह रिमाइंडर कैसे जोड़ना चाहेंगे?',
    subtitle:
      'दवा का नाम, खुराक और समय बिल्कुल वैसा ही दर्ज करें जैसा आपके स्वास्थ्य विशेषज्ञ ने दिया है या पर्चे पर लिखा है।',
    optionsAria: 'जानकारी दर्ज करने का तरीका चुनें',
    speakTitle: 'बोलकर जानकारी दें',
    speakDesc:
      'दवा का नाम, खुराक और समय बोलकर बताएं (अगले चरण में आपकी पुष्टि के बाद ही माइक चालू होगा)',
    typeTitle: 'लिखकर जानकारी दें',
    typeDesc: 'कीबोर्ड से फ़ॉर्म के बॉक्स भरें',
    selectedTag: 'चुना हुआ',
    reassuranceNote:
      'सहेजने से पहले आप किसी भी चरण में बदलाव कर सकते हैं या लिखने पर जा सकते हैं। Dawa Dost केवल वही याद दिलाता है जो आप दर्ज करते हैं।',
  },
  addType: {
    backToVoiceAria: 'आवाज़ चरण पर वापस जाएं',
    backToMethodAria: 'तरीका चुनने पर वापस जाएं',
    heading: 'लिखकर रिमाइंडर विवरण भरें',
    subtitle:
      'दवा का नाम, खुराक और समय बिल्कुल वैसा ही भरें जैसा आपके स्वास्थ्य विशेषज्ञ ने बताया है या निर्देशों में लिखा है।',
    voiceFallbackNotice:
      'आप बोलने से लिखने पर आ गए हैं। पहले से दर्ज शब्द नीचे रखे गए हैं ताकि आप उन्हें सुधार सकें या बाकी भर सकें।',
    medicineLabel: 'दवा का नाम (आवश्यक)',
    medicinePlaceholder: 'निर्देशों में लिखा दवा का नाम भरें',
    medicineMissingError: 'कृपया निर्देशों के अनुसार दवा का सही नाम लिखें।',
    doseLabel: 'खुराक की जानकारी (आवश्यक)',
    dosePlaceholder: 'निर्देशों में लिखी पूरी खुराक भरें',
    doseHint:
      'जैसा आप लिखते हैं वैसा ही रखा जाता है—Dawa Dost खुद कुछ नहीं बदलता या सुझाता।',
    doseMissingError:
      'कृपया स्वास्थ्य विशेषज्ञ या निर्देशों के अनुसार खुराक लिखें।',
    timeLabel: 'रिमाइंडर का समय (आवश्यक)',
    timeHint: 'घंटे और मिनट में सही रिमाइंडर समय चुनें।',
    timeUnclearError: (spoken) =>
      `आवाज़ में “${spoken}” सुना गया। कृपया समय कंट्रोल से सही समय चुनें।`,
    timeMissingError: 'कृपया आगे बढ़ने से पहले रिमाइंडर का समय चुनें।',
    timeInvalidError: 'कृपया HH:MM फ़ॉर्मेट में सही समय दर्ज करें।',
    onceDateLabel: 'रिमाइंडर की तारीख़ (आवश्यक)',
    startDateLabel: 'शुरुआती तारीख़ (आवश्यक)',
    onceDateHint:
      'डिवाइस की सही स्थानीय तारीख़ चुनें। रिमाइंडर अपने-आप किसी दूसरे दिन नहीं बदला जाएगा।',
    startDateHint:
      'वह स्थानीय शुरुआती तारीख़ चुनें जब से यह दोहराव शुरू होना है।',
    dateMissingError: 'कृपया आगे बढ़ने से पहले तारीख़ चुनें।',
    dateInvalidError: 'कृपया एक मान्य तारीख़ चुनें।',
    datePastError: (todayDisplay) =>
      `यह तारीख़ बीत चुकी है। कृपया आज (${todayDisplay}) या आने वाली तारीख़ चुनें।`,
    timePastForDateError: (nowDisplay) =>
      `आज का यह समय (${nowDisplay}) बीत चुका है। आज का बाद वाला समय चुनें या खुद आने वाली तारीख़ चुनें।`,
    continueToReview: 'समीक्षा के लिए आगे बढ़ें',
    switchToVoice: 'इसके बजाय बोलकर जोड़ें',
  },
  addVoice: {
    backToMethodAria: 'तरीका चुनने पर वापस जाएं',
    guidedAria: 'आवाज़ से विवरण चरण',
    progressAria: 'आवाज़ प्रविष्टि प्रगति',
    promptAria: 'आवाज़ निर्देश',
    reviewAria: 'सुने गए शब्दों की समीक्षा',
    fieldOf: (step, total) => `आवाज़ विवरण ${step} / ${total}:`,
    switchVoiceLangAria: 'अंग्रेज़ी और हिन्दी के बीच भाषा बदलें',
    requestedLocale: (locale, isHindi) =>
      isHindi
        ? `अनुरोधित बोली भाषा: हिन्दी (${locale})`
        : `अनुरोधित बोली भाषा: English (${locale})`,
    browserSpeechNote:
      'यह जहाँ ब्राउज़र द्वारा समर्थित हो वहाँ अंग्रेज़ी (en-IN) या हिन्दी (hi-IN) स्पीच पहचान का उपयोग करता है—यह हर भारतीय भाषा या बोलने के हर लहजे को समर्थित करने का दावा नहीं करता। ऑडियो आपके ब्राउज़र या डिवाइस की स्पीच सेवा पर भेजा जा सकता है। मूल शब्द स्क्रीन पर रहते हैं; स्पष्ट समय और नाश्ता/दोपहर/रात की पूरी संख्या समीक्षा के लिए मानक रूप में दिख सकती है।',
    languageChooserLabel: 'बोली भाषा:',
    englishOption: 'English (en-IN)',
    hindiOption: 'हिन्दी (hi-IN)',
    switchToOtherLangBtn: (isHindi) =>
      isHindi ? 'बोली भाषा English (en-IN) करें' : 'बोली भाषा हिन्दी (hi-IN) करें',
    confidenceReportedLabel: (pct) => `ब्राउज़र विश्वसनीयता स्कोर: ${pct}%`,
    lowConfidenceTitle: 'मैंने यह बिल्कुल स्पष्ट नहीं सुना — कृपया ध्यान से जांचें',
    lowConfidenceBody:
      'ब्राउज़र की स्पीच सेवा ने इस हिस्से के लिए कम निश्चितता बताई है। नीचे दिखाए गए शब्द जांचें, चाहें तो बदलें, फिर से बोलें, भाषा बदलें, या टाइप करें।',
    editTranscriptLabel: (fieldLabel) =>
      `आगे बढ़ने से पहले ${fieldLabel} बदलें (वैकल्पिक)`,
    editTranscriptHint:
      'बिल्कुल वही शब्द रखे गए हैं (अंग्रेज़ी/हिन्दी मिश्रण सहित)। बदलने से केवल अगली समीक्षा में दिखने वाला टेक्स्ट अपडेट होता है।',
    editTranscriptEmptyError:
      'आगे बढ़ने के लिए कृपया यह जानकारी लिखें, फिर से बोलें, या “इसके बजाय लिखें” चुनें।',
    permissionIntro: {
      sectionAria: 'माइक्रोफ़ोन अनुमति की जानकारी',
      badge: 'सुनने से पहले',
      heading: 'बोलकर प्रविष्टि शुरू करने पर ही माइक्रोफ़ोन का उपयोग होगा',
      micRuleBody:
        'जब तक आप बोलकर प्रविष्टि शुरू नहीं करते, माइक्रोफ़ोन बंद रहता है—पेज खुलते ही कुछ भी सुना नहीं जाता। “बोलकर जारी रखें” चुनने के बाद ही आपका ब्राउज़र माइक्रोफ़ोन की अनुमति माँगेगा।',
      processingHeading: 'आवाज़ की प्रोसेसिंग कैसे होती है',
      processingBody: (locale) =>
        `बोलकर प्रविष्टि आपके ब्राउज़र की अंतर्निर्मित स्पीच पहचान (${locale}) का उपयोग करती है। आपके ब्राउज़र या डिवाइस के अनुसार, शब्दों को पहचानने के लिए बोली गई आवाज़ को ब्राउज़र या ऑपरेटिंग सिस्टम की स्पीच सेवा पर भेजा जा सकता है—Dawa Dost यह गारंटी नहीं देता कि ऑडियो केवल इसी डिवाइस पर ही प्रोसेस हो।`,
      reviewAndStorageBody:
        'Dawa Dost कोई कच्चा ऑडियो रिकॉर्ड या सहेजता नहीं है। पहचाने गए शब्द स्क्रीन पर दिखाई देते हैं ताकि रिमाइंडर बनने से पहले आप उनकी समीक्षा कर सकें।',
      alreadyBlockedNotice:
        'ब्राउज़र सेटिंग्स में अभी माइक्रोफ़ोन अनुमति बंद है। “बोलकर जारी रखें” चुनने पर पुनः जाँच या सुधार निर्देश दिखेंगे, या आप अभी “इसके बजाय लिखें” चुन सकते हैं।',
      continueWithVoiceBtn: 'बोलकर जारी रखें',
      typeInsteadBtn: 'इसके बजाय लिखें',
    },
    steps: {
      medicineName: {
        shortLabel: 'दवा का नाम',
        prompt: 'दवा का नाम बिल्कुल वैसा ही बोलें जैसा लिखा है।',
        example: 'उदाहरण: “मेटफॉर्मिन 500 एमजी”',
        confirmLabel: 'नाम चुनें और आगे बढ़ें',
      },
      doseText: {
        shortLabel: 'खुराक',
        prompt: 'खुराक बिल्कुल वैसी ही बोलें जैसी निर्देशों में लिखी है।',
        example: 'उदाहरण: “नाश्ते के बाद 1 गोली”',
        confirmLabel: 'खुराक चुनें और आगे बढ़ें',
      },
      scheduledTimeText: {
        shortLabel: 'रिमाइंडर समय',
        prompt: 'रिमाइंडर किस समय का होना चाहिए?',
        example: 'उदाहरण: “सुबह 8:00 बजे” या “8:00 AM”',
        confirmLabel: 'समय चुनें और आगे बढ़ें',
      },
      repeat: {
        shortLabel: 'दोहराव',
        prompt:
          'निर्देशों के अनुसार यह रिमाइंडर कितनी बार दोहराया जाना चाहिए?',
        example:
          'उदाहरण: “एक बार”, “हर दिन”, “सप्ताह के चुने हुए दिन”, या “सोमवार और बुधवार”',
        confirmLabel: 'दोहराव चुनें और आगे बढ़ें',
      },
      scheduledDate: {
        shortLabel: 'तारीख़',
        prompt: 'यह रिमाइंडर किस तारीख़ का होना चाहिए? (या नीचे तारीख़ चुनें)',
        promptOnce:
          'यह रिमाइंडर किस तारीख़ का होना चाहिए? (या नीचे चुनें)',
        promptRecurring:
          'यह दोहराव किस शुरुआती तारीख़ से शुरू होना चाहिए? (या नीचे चुनें)',
        example: 'उदाहरण: “आज”, “कल”, या “5 दिसंबर”',
        confirmLabel: 'समीक्षा करें और पुष्टि करें',
      },
    },
    dateStep: {
      orPickHint:
        'ऊपर स्पष्ट तारीख़ बोलें, या नीचे दिए गए कैलेंडर कंट्रोल से सीधे चुनें।',
      pickerCardTitle: 'तारीख़ सीधे चुनें',
      usePickedDateBtn: 'समीक्षा करें और पुष्टि करें',
      unmatchedDateTitle: 'स्पष्ट तारीख़ पहचानी नहीं जा सकी',
      unmatchedDateBody:
        'Dawa Dost अस्पष्ट तारीख़ों का अंदाज़ा नहीं लगाता और रिमाइंडर को अपने-आप दूसरे दिन नहीं ले जाता। नीचे कैलेंडर से सही तारीख़ चुनें या फिर से बोलें।',
      pastDateWarning:
        'यह तारीख़ या समय बीत चुका है। रिमाइंडर अपने-आप कल पर नहीं टाला गया—नीचे सही स्थानीय तारीख़ चुनें या फिर बोलें।',
      matchedDatePrefix: 'चुनी गई तारीख़',
    },
    repeatStep: {
      supportedHint:
        'समर्थित विकल्प: एक बार, हर दिन, या सप्ताह के चुने हुए दिन। आप बोलने के बजाय नीचे से सीधे भी चुन सकते हैं।',
      chooseManualBtn: 'खुद दोहराव चुनें',
      matchedHeading: 'पुष्टि के लिए चुना गया दोहराव',
      matchedConfirmNote:
        'आगे बढ़ने से पहले नीचे चुने गए दोहराव की पुष्टि करें या उसे बदलें।',
      selectDaysPromptNote:
        'आगे बढ़ने से पहले नीचे सप्ताह के ठीक वही दिन चुनें।',
      unmatchedTitle: 'यह किसी समर्थित दोहराव विकल्प से मेल नहीं खाया',
      unmatchedBody:
        'Dawa Dost केवल एक बार, हर दिन, या सप्ताह के चुने हुए दिन समर्थित करता है और अस्पष्ट निर्देशों का अंदाज़ा या बदलाव नहीं करता। यदि इनमें से कोई आपके ठीक निर्देशों से मेल खाता है तो नीचे चुनें, वरना फिर से बोलें या “इसके बजाय लिखें” चुनें। अनुमानित शेड्यूल न सहेजें।',
      selectPatternError:
        'आगे बढ़ने से पहले कृपया नीचे एक बार, हर दिन, या सप्ताह के चुने हुए दिन की पुष्टि करें, फिर बोलें, या “इसके बजाय लिखें” चुनें।',
    },
    listening: 'सुन रहा है…',
    tapMicToSpeak: 'बोलने के लिए माइक दबाएं',
    stopListeningAria: (fieldLabel) => `${fieldLabel} सुनना बंद करें`,
    startListeningAria: (fieldLabel) => `${fieldLabel} बोलने के लिए माइक दबाएं`,
    hearPrompt: 'निर्देश सुनें',
    stopPrompt: 'आवाज़ रोकें',
    muteAudio: 'म्यूट करें',
    unmuteAudio: 'अनम्यूट करें',
    spokenPromptsOff: 'बोलकर संकेत म्यूट हैं',
    guidanceAudioHint:
      'केवल इस चरण के निर्देश सुनाए जाएंगे (दबाने तक माइक्रोफ़ोन बंद रहेगा)।',
    speechUnavailableNotice:
      'इस ब्राउज़र में बोलकर सुनाना उपलब्ध नहीं है। सभी निर्देश स्क्रीन पर दिखते रहेंगे।',
    hearingPrefix: 'सुना जा रहा है:',
    stopListening: 'सुनना बंद करें',
    readyHint:
      'कुछ भी अपने-आप सहेजा नहीं जाता। आप ब्राउज़र द्वारा सुने गए ठीक शब्दों की जांच करेंगे।',
    recognizedTag: (fieldLabel) => `सुने गए शब्द • ${fieldLabel}`,
    recognizedIntro: 'पहचाने गए शब्द (बिल्कुल वैसे ही रखे गए हैं):',
    recognizedNote:
      'मूल शब्द ऊपर ज्यों-के-त्यों रखे हैं। स्पष्ट समय और नाश्ता/दोपहर/रात की पूरी संख्या नीचे मानक रूप में दिख सकती है। आगे बढ़ने से पहले हर बदले हुए मान को मूल निर्देश से मिलाएं; अस्पष्ट जानकारी का अनुमान नहीं लगाया जाता।',
    structuredDoseFormatNote: (value) =>
      `${value} को नाश्ता–दोपहर–रात के क्रम में रखा गया है। आगे बढ़ने से पहले इसे ऊपर के मूल शब्दों से मिलाएं।`,
    timeFieldHint:
      'स्पष्ट समय अपने-आप भरा जाता है। यदि समय साफ़ न पहचाना जाए, तो यहाँ सही समय चुनें।',
    retryField: 'फिर से बोलें',
    typeInstead: 'इसके बजाय लिखें',
    unsupportedHeading: 'इस ब्राउज़र में आवाज़ इनपुट समर्थित नहीं है',
    unsupportedBody:
      'यह ब्राउज़र अभी आवाज़ पहचान का समर्थन नहीं करता और माइक्रोफ़ोन चालू नहीं किया गया है। आगे बढ़ने के लिए नीचे “लिखकर जानकारी भरें” चुनें और दवा का नाम, खुराक व समय कीबोर्ड से दर्ज करें।',
    unavailableFallbackTitle: 'मैं यह ठीक से नहीं सुन सका',
    unavailableFallbackBody:
      'कुछ भी अपने-आप नहीं भरा गया और आपकी पिछली जानकारी ज्यों-की-त्यों रखी है। फिर से बोलें, भाषा बदलें, या लिखकर दर्ज करें।',
    tryMicAgain: 'माइक फिर से आज़माएं',
    trySpeakingAgain: 'इस चरण को फिर से बोलें',
    typeDetailsInstead: 'लिखकर जानकारी भरें',
    errors: {
      'mic-denied': {
        title: 'माइक्रोफ़ोन की अनुमति बंद है',
        message:
          'माइक्रोफ़ोन की अनुमति अस्वीकार या बंद होने के कारण आवाज़ प्रविष्टि शुरू नहीं हो सकी और कोई ऑडियो रिकॉर्ड नहीं हुआ। आपकी पिछली जानकारी ज्यों-की-त्यों रखी है—लिखकर आगे बढ़ने के लिए नीचे “इसके बजाय लिखें” चुनें, या ब्राउज़र सेटिंग्स में अनुमति चालू करके फिर कोशिश करें।',
      },
      'no-speech': {
        title: 'मैं यह ठीक से नहीं सुन सका',
        message:
          'स्पष्ट आवाज़ सुनाई नहीं दी, इसलिए कुछ भी अपने-आप नहीं भरा गया। आपकी पिछली जानकारी अभी भी रखी है—फिर से बोलें, समर्थित भाषा चुनें, या लिखकर दर्ज करें।',
      },
      'audio-capture': {
        title: 'माइक्रोफ़ोन ऑडियो नहीं पकड़ सका',
        message:
          'कृपया जांचें कि माइक्रोफ़ोन जुड़ा है और किसी अन्य ऐप में उपयोग नहीं हो रहा, फिर इस चरण को दोहराएं या लिखकर भरें।',
      },
      network: {
        title: 'आवाज़ पहचान सेवा अभी उपलब्ध नहीं है',
        message:
          'आपके ब्राउज़र की स्पीच सेवा कनेक्ट नहीं हो सकी। कुछ भी भरा नहीं गया और पिछली जानकारी ज्यों-की-त्यों रखी है—फिर से बोलें या लिखकर भरें।',
      },
      'language-not-supported': {
        title: 'चुनी गई बोली भाषा यहाँ समर्थित नहीं है',
        message:
          'यह ब्राउज़र अभी इस भाषा के लिए आवाज़ पहचान का समर्थन नहीं करता। आपकी भरी हुई जानकारी ज्यों-की-त्यों रखी है—नीचे दूसरी समर्थित भाषा चुनें या लिखकर दर्ज करें।',
      },
      default: {
        title: 'मैं यह स्पष्ट रूप से नहीं पकड़ सका',
        message:
          'कुछ भी अपने-आप नहीं भरा गया और पिछली जानकारी ज्यों-की-त्यों रखी है। फिर से बोलें, दूसरी भाषा चुनें, या लिखकर दर्ज करें।',
      },
    },
  },
  addReview: {
    backToPreviousAria: 'पिछली स्क्रीन पर वापस जाएं',
    backToVoiceAria: 'आवाज़ चरण पर वापस जाएं',
    backToTypedAria: 'लिखने वाले चरण पर वापस जाएं',
    heading: 'समीक्षा और पुष्टि करें',
    userProvidedBadge: 'आपका दर्ज विवरण',
    subtitle:
      'नीचे दिए गए विवरण जांचें। हर जानकारी केवल आपके दर्ज किए शब्दों से ली गई है।',
    summaryAria: 'समीक्षा सारांश',
    heardSummary: (medicine, dose, date, time, repeat) =>
      `“मैंने सुना ${medicine}, ${dose}, ${date} को ${time} पर (${repeat})। क्या यह सही है?”`,
    heardSpoken: (medicine, dose, date, time, repeat) =>
      `मैंने सुना ${medicine}, ${dose}, ${date} को, ${time} पर, ${repeat}। क्या यह सही है?`,
    missingMedicineBracket: '[दवा का नाम]',
    missingDoseBracket: '[खुराक]',
    missingDateBracket: '[तारीख़]',
    missingTimeBracket: '[समय]',
    missingRepeatBracket: '[दोहराव]',
    missingMedicineSpoken: 'दवा का नाम दर्ज नहीं',
    missingDoseSpoken: 'खुराक दर्ज नहीं',
    missingDateSpoken: 'तारीख़ दर्ज नहीं',
    missingTimeSpoken: 'समय दर्ज नहीं',
    missingRepeatSpoken: 'दोहराव अभी चुना नहीं',
    dateBadgeLabel: 'तारीख़',
    startDateBadgeLabel: 'शुरुआत',
    legacyDateNotice:
      'इस सहेजे गए रिमाइंडर में अभी कोई तारीख़ दर्ज नहीं थी। आपकी दवा का नाम, खुराक और समय बिना बदले नीचे रखे गए हैं—भविष्य के रिमाइंडर चालू होने से पहले तारीख़ चुनें।',
    readAloudOff: 'ज़ोर से सुनें (म्यूट)',
    stopReading: 'आवाज़ रोकें',
    readAloud: 'विवरण ज़ोर से सुनें',
    muteAudio: 'म्यूट करें',
    unmuteAudio: 'अनम्यूट करें',
    readingAloudStatus: 'विवरण ज़ोर से पढ़ा जा रहा है…',
    readAloudHint:
      'दबाने पर ऊपर लिखा पूरा सारांश बिना किसी बदलाव के सुनाया जाएगा।',
    spokenPromptsOffNotice: 'सेटिंग्स में बोलकर संकेत म्यूट किए गए हैं।',
    speechUnsupportedNotice:
      'इस ब्राउज़र में बोलकर सुनाना उपलब्ध नहीं है; पूरा विवरण ऊपर दिख रहा है।',
    speechStartErrorNotice:
      'अभी आवाज़ चल नहीं सकी; पूरा विवरण ऊपर स्पष्ट रूप से दिख रहा है।',
    medicineLabel: 'दवा का नाम (आवश्यक)',
    medicinePlaceholder: 'दवा का ठीक नाम लिखें',
    medicineMissingError: 'कृपया निर्देशों के अनुसार दवा का नाम लिखें।',
    doseLabel: 'खुराक की जानकारी (आवश्यक)',
    dosePlaceholder: 'सही खुराक लिखें',
    doseHint:
      'जैसा आप दर्ज करते हैं वैसा ही रखा जाता है—Dawa Dost निर्देश नहीं बदलता।',
    doseMissingError: 'कृपया पर्चे या निर्देश के अनुसार सही खुराक लिखें।',
    timeLabel: 'रिमाइंडर का समय (आवश्यक)',
    timeUnclearError: (spoken) =>
      `आवाज़ में “${spoken}” सुना गया। कृपया समय कंट्रोल से सही समय चुनें।`,
    timeMissingError: 'कृपया पुष्टि करने से पहले रिमाइंडर का समय चुनें।',
    editDetails: 'विवरण बदलें',
    confirmAndSave: 'पुष्टि करें और सहेजें',
    editingPausedNotice:
      'यह रिमाइंडर अभी रुका हुआ है। बदलाव सहेजने के बाद भी जब तक आप रिमाइंडर में इसे फिर से शुरू नहीं करते, यह रुका ही रहेगा।',
    editingScheduleChangeNotice:
      'तारीख़, समय या दोहराव बदलने पर केवल आगे के अवसर बदलते हैं और सहेजने से पहले आपसे पुष्टि माँगी जाएगी। पुराना इतिहास अपने मूल विवरण और जवाब के साथ सुरक्षित रहता है।',
    confirmEditDialogTitle: 'आगे के रिमाइंडर पर समय-सारिणी बदलाव लागू करें?',
    confirmEditDialogDesc:
      'तारीख़, समय या दोहराव में बदलाव इस शेड्यूल के केवल आगे के रिमाइंडर पर लागू होगा। पुराने अवसरों का इतिहास बिना किसी बदलाव के सुरक्षित रहेगा।',
    confirmEditPendingLine: (count) =>
      `आगे के ${count} लंबित अवसर नई समय-सारिणी के अनुसार दोबारा तय होंगे।`,
    confirmEditSnoozedLine: (date, originalTime, snoozedTime) =>
      `${date} का टाला गया रिमाइंडर (तय समय ${originalTime}, बाद में ${snoozedTime}) नई समय-सारिणी से बदल दिया जाएगा।`,
    confirmEditHistoryPreservedLine: (count) =>
      count === 0
        ? 'पुराने इतिहास का कोई रिकॉर्ड नहीं बदला जाएगा।'
        : `${count} पुराने अवसर रिकॉर्ड बिल्कुल वैसे ही सुरक्षित रहेंगे।`,
    confirmEditPausedKeptLine:
      'यह रिमाइंडर रुका हुआ ही रहेगा—जब तक आप इसे फिर से शुरू नहीं करते, आगे कोई अलर्ट नहीं चलेगा।',
    confirmEditApplyBtn: 'समय-सारिणी बदलाव सहेजें',
  },
  reminderSaved: {
    sectionAria: 'रिमाइंडर सहेजे जाने की पुष्टि',
    cardAria: 'सहेजे गए रिमाइंडर का विवरण',
    heading: 'रिमाइंडर सहेजा गया',
    updatedHeading: 'रिमाइंडर अपडेट किया गया',
    sessionOnlyHeading: 'केवल इस सत्र के लिए रखा गया',
    sessionOnlyUpdatedHeading: 'केवल इस सत्र के लिए अपडेट किया गया',
    savedBanner: (medicine) => `${medicine} इस डिवाइस पर सहेजा गया।`,
    updatedBanner: (medicine) =>
      `${medicine} में किए गए बदलाव इस डिवाइस पर सहेजे गए।`,
    sessionOnlyBanner: (medicine) =>
      `${medicine} ब्राउज़र स्टोरेज में सहेजा नहीं गया — यह केवल इस सत्र की मेमोरी में है और पेज बंद करने पर हट सकता है।`,
    sessionOnlyUpdatedBanner: (medicine) =>
      `${medicine} के बदलाव ब्राउज़र स्टोरेज में सहेजे नहीं गए — ये केवल इस सत्र की मेमोरी में हैं और पेज बंद करने पर हट सकते हैं।`,
    subtitleSaved:
      'यह डेमो आपके रिमाइंडर विवरण इसी ब्राउज़र में सहेजता है। यह आपको आज की दिनचर्या में दिखेगा।',
    subtitlePaused:
      'आपके बदलाव इस ब्राउज़र में सहेजे गए हैं। यह रिमाइंडर जब तक आप रिमाइंडर टैब से इसे फिर से शुरू नहीं करते, रुका हुआ ही रहेगा।',
    subtitleSessionOnlyUnavailable:
      'ब्राउज़र स्टोरेज अभी उपलब्ध नहीं है। यह रिमाइंडर इस खुले टैब में काम करेगा, पर पेज बंद करने पर बदलाव हट सकते हैं।',
    subtitleSessionOnlyFull:
      'ब्राउज़र स्टोरेज भरा हुआ है, इसलिए यह रिमाइंडर लिखा नहीं जा सका। यह इस टैब के खुले रहने तक मेमोरी में रहेगा और पेज बंद करने पर हट सकता है।',
    subtitleSessionOnlyCorrupt:
      'पहले से मौजूद अपठनीय ब्राउज़र डेटा को बिना छुए सुरक्षित रखा गया है, इसलिए यह रिमाइंडर केवल इस सत्र की मेमोरी में है और पेज बंद करने पर हट सकता है।',
    subtitleEmpty:
      'यह डेमो आपके रिमाइंडर विवरण इसी ब्राउज़र में सहेजता है। विवरण देखने के लिए एक रिमाइंडर जोड़ें।',
    demoTag: 'डेमो उदाहरण • ब्राउज़र में अपडेट किया गया',
    userTag: 'उपयोगकर्ता द्वारा दर्ज विवरण',
    userSessionOnlyTag: 'केवल इस सत्र की मेमोरी • ब्राउज़र में सहेजा नहीं गया',
    repeatFieldLabel: 'दोहराव',
    dateFieldLabel: 'तारीख़',
    startDateFieldLabel: 'शुरुआती तारीख़',
    emptyTitle: 'इस सत्र में कोई नया रिमाइंडर सहेजा नहीं गया',
    emptyBody:
      'नया दवा रिमाइंडर भरने और पुष्टि करने के लिए नीचे “एक और रिमाइंडर जोड़ें” चुनें।',
    addAnother: 'एक और रिमाइंडर जोड़ें',
  },
  reminderDue: {
    emptyAria: 'कोई रिमाइंडर उपलब्ध नहीं है',
    cardAria: 'इन-ऐप रिमाइंडर संकेत',
    noRemindersHeading: 'खोलने के लिए अभी कोई रिमाइंडर नहीं है',
    noRemindersBody:
      'यहाँ इन-ऐप रिमाइंडर आज़माने के लिए पहले एक दवा रिमाइंडर जोड़ें।',
    backToTodayLabel: 'आज पर वापस जाएं',
    demoBadge: 'डेमो रिमाइंडर',
    inAppBadge: 'इन-ऐप रिमाइंडर',
    promptQuestion: (medicine) =>
      `${medicine} का समय हो गया है। क्या आपने इसे ले लिया है?`,
    promptQuestionHidden:
      'तय रिमाइंडर का समय हो गया है। क्या आपने इसे ले लिया है?',
    sourceSubline: (source) =>
      `यह ब्राउज़र टैब खुले रहने पर इन-ऐप संकेत • ${source}`,
    enteredDoseHeading: 'दर्ज खुराक',
    sampleDoseHeading: 'नमूना खुराक • डेमो डेटा',
    sampleTimeBadge: (time) => `नमूना समय • ${time}`,
    takenBtn: 'लिया गया',
    remindLaterBtn: 'बाद में याद दिलाएं',
    editReminderLink: 'रिमाइंडर बदलें',
    hearPromptBtn: 'संदेश सुनें',
    stopAudioBtn: 'आवाज़ रोकें',
    muteBtn: 'म्यूट करें',
    unmuteBtn: 'अनम्यूट करें',
    speakingNowLabel: 'रिमाइंडर संदेश सुनाया जा रहा है…',
    audioClarification:
      'केवल ऊपर लिखा संदेश पढ़कर सुनाएगा (माइक बंद रहता है; ऑडियो रिकॉर्ड नहीं होता)।',
    mutedNotice: 'सेटिंग्स में बोलकर संकेत म्यूट हैं।',
    speechUnavailableNotice:
      'इस ब्राउज़र में बोलकर सुनाना उपलब्ध नहीं है। पूरा रिमाइंडर ऊपर दिख रहा है।',
    voiceResponseAria: 'आवाज़ से जवाब दें',
    sayResponseBtn: 'बोलकर जवाब दें',
    voiceCommandsHint: (locale) =>
      `“लिया गया” या “बाद में याद दिलाएं” कहें (${locale})। टैप करने तक माइक बंद रहता है; ब्राउज़र की स्पीच सेवा शब्दों को पहचानती है (आवाज़ ब्राउज़र या डिवाइस सेवा पर भेजी जा सकती है) और Dawa Dost कच्चा ऑडियो नहीं सहेजता।`,
    voiceMicDeniedMessage:
      'आपके ब्राउज़र में माइक्रोफ़ोन की अनुमति बंद है। फिर कोशिश करने के लिए ब्राउज़र सेटिंग्स में अनुमति दें, या नीचे दिए गए “लिया गया” और “बाद में याद दिलाएं” बटन का उपयोग करें।',
    voiceListeningHeading: 'आपका जवाब सुना जा रहा है…',
    voiceListeningHint: '“लिया गया” या “बाद में याद दिलाएं” कहें, या रद्द करें दबाएं।',
    voiceInterimPrefix: 'सुना जा रहा है:',
    voiceCancelBtn: 'रद्द करें',
    voiceTryAgainBtn: 'फिर से कोशिश करें',
    voiceUseButtonsInstead: 'या नीचे दिए गए बटन चुनें।',
    voiceHeardLabel: (transcript) => `सुना गया: “${transcript}”`,
    voiceConfirmTakenTitle: (medicine) =>
      `पुष्टि करें: क्या ${medicine} को “लिया गया” दर्ज करें?`,
    voiceConfirmTakenHint:
      'अभी स्थिति बदली नहीं गई है। अपना जवाब दर्ज करने के लिए नीचे पुष्टि करें।',
    voiceConfirmTakenBtn: '“लिया गया” की पुष्टि करें',
    voiceConfirmLaterTitle: (medicine) =>
      `पुष्टि करें: क्या ${medicine} के लिए बाद का समय चुनें?`,
    voiceConfirmLaterHint:
      'अगली स्क्रीन पर आप खुद नया समय चुनेंगे। कोई देरी अपने आप नहीं चुनी जाती।',
    voiceConfirmLaterBtn: '“बाद में याद दिलाएं” की पुष्टि करें',
    voiceLowConfidenceNote: (pct) =>
      `ब्राउज़र ने कम स्पष्टता स्कोर (${pct}%) बताया है। तभी पुष्टि करें जब यह सही हो।`,
    voiceUnclearHeading: 'मैं यह स्पष्ट रूप से नहीं समझ सका',
    voiceUnclearBody:
      'कृपया “लिया गया” या “बाद में याद दिलाएं” कहें, फिर कोशिश करें, यदि आवश्यक हो तो भाषा बदलें, या नीचे का बटन चुनें। रिमाइंडर बदला नहीं गया है।',
    voiceUnsupportedTitle: 'इस ब्राउज़र में आवाज़ से जवाब उपलब्ध नहीं है',
    voiceUnsupportedBody:
      'यह ब्राउज़र अभी वॉइस इनपुट समर्थित नहीं करता। कृपया नीचे “लिया गया” या “बाद में याद दिलाएं” बटन का उपयोग करें।',
  },
  takenResponse: {
    notFoundAria: 'रिमाइंडर नहीं मिला',
    notFoundHeading: 'रिमाइंडर नहीं मिला',
    notFoundBody:
      'इस डिवाइस पर वह रिमाइंडर नहीं मिला। कोई स्थिति बदली नहीं गई है।',
    recordedAria: 'जवाब दर्ज होने की पुष्टि',
    recordedHeading: 'जवाब दर्ज किया गया',
    sessionOnlyHeading: 'केवल इस सत्र के लिए दर्ज किया गया',
    recordedSubline: (medicine) =>
      `केवल आपके टैप के आधार पर ${medicine} को “लिया गया” (उपयोगकर्ता द्वारा दर्ज जवाब) लिखा गया है।`,
    detailsAria: 'दर्ज जवाब का विवरण',
    medicineField: 'दवा',
    occurrenceDateField: 'निर्धारित दिन',
    scheduledTimeField: 'तय समय',
    recordedAtField: 'जवाब दर्ज होने का समय',
    justNow: 'अभी',
    recordedFromField: 'कहाँ से दर्ज',
    recordedFromValue: '“लिया गया” पर आपका टैप (केवल ऐप में टैप दर्शाता है)',
    demoNote:
      'आज पृष्ठ पर यह रिमाइंडर केवल आपके टैप के आधार पर “लिया गया” दिखता है। यह दवा लेने का प्रमाण नहीं है।',
    sessionOnlyNote:
      'ब्राउज़र स्टोरेज में यह बदलाव सहेजा नहीं जा सका। “लिया गया” केवल इस खुले सत्र की मेमोरी में है और पेज बंद करने पर हट सकता है।',
  },
  remindLater: {
    notFoundHeading: 'रिमाइंडर नहीं मिला',
    notFoundBody:
      'इस ब्राउज़र में वह रिमाइंडर नहीं मिला। कोई समय या स्थिति बदली नहीं गई है।',
    backToReminderAria: 'रिमाइंडर संकेत पर वापस जाएं',
    badgeLabel: 'बाद में याद दिलाएं',
    chooserHeading: 'नया रिमाइंडर समय चुनें',
    chooserSubtitle:
      'अभी के बाद कोई समय या आने वाली तारीख़ चुनें, फिर केवल इसी अवसर को बदलने की पुष्टि करें।',
    selectedReminderAria: 'चुना गया रिमाइंडर',
    scheduledSectionLabel: 'तय रिमाइंडर',
    currentlyDeferred: (time) => `अभी ${time} तक टाला गया`,
    healthcareInstructionNote:
      'ऐसा समय चुनें जो आपके स्वास्थ्य विशेषज्ञ के निर्देशों के अनुसार हो।',
    newDateLabel: 'नयी रिमाइंडर तारीख़',
    newDateHint: 'आज के लिए आज की तारीख़ रखें, या आगे का कोई दिन चुनें।',
    datePastError: 'कृपया आज या आने वाली कोई स्थानीय तारीख़ चुनें।',
    newTimeLabel: 'नया रिमाइंडर समय',
    newTimeHint:
      'चुनी गई तारीख़ पर मौजूदा समय के बाद का समय चुनें। कोई समय पहले से नहीं चुना गया है।',
    overlapWarning: (dateDisplay, timeDisplay) =>
      `${dateDisplay} को ${timeDisplay} पर पहले से एक अन्य रिमाइंडर तय है। पुष्टि करने पर दोनों आज की सूची में अलग-अलग रहेंगे—किसी को हटाया या मिलाया नहीं जाएगा।`,
    timeEmptyError: 'कृपया पुष्टि करने से पहले नया समय चुनें।',
    timePastError: (nowTime) =>
      `कृपया आज के लिए ${nowTime} के बाद का समय चुनें।`,
    readyPreview: (medicine, newTime) =>
      `नीचे पुष्टि करने पर ${medicine} को ${newTime} तक टाला जाएगा।`,
    confirmNewTime: 'नए समय की पुष्टि करें',
    cancelAndGoBack: 'रद्द करें और वापस जाएं',
    confirmedHeading: 'रिमाइंडर अपडेट किया गया',
    confirmedSessionOnlyHeading: 'केवल इस सत्र के लिए टाला गया',
    confirmedSubline: (medicine, time) =>
      `${medicine} आपको ${time} पर फिर से याद दिलाएगा।`,
    detailsAria: 'अपडेट किए गए रिमाइंडर का विवरण',
    detailsLabel: 'बदला हुआ समय विवरण',
    doseTextField: 'खुराक',
    occurrenceDateField: 'निर्धारित दिन',
    newTimeField: 'नया रिमाइंडर समय',
    originalTimeField: 'मूल तय समय',
    responseRecordedField: 'दर्ज जवाब',
    responseRecordedVal: (time) => `बाद में याद दिलाएं (${time} पर)`,
    savedNote: (time) =>
      `इसी ब्राउज़र में सहेजा गया। आज पृष्ठ पर यह रिमाइंडर ${time} तक टाला हुआ दिखता है; इसे “लिया गया” नहीं माना गया है।`,
    sessionOnlyNote: (time) =>
      `ब्राउज़र स्टोरेज में नहीं लिखा जा सका। आज पृष्ठ पर यह रिमाइंडर केवल इस सत्र की मेमोरी में ${time} तक टाला गया है; पेज बंद करने पर बदलाव हट सकते हैं।`,
    scheduleUnchangedNote: (time) =>
      `केवल इसी दिन का समय बदला गया है। आपकी नियमित समय-सारिणी ${time} पर ही रहेगी।`,
  },
  family: {
    heading: 'परिवार देखभाल दृश्य',
    demoDeviceBadge: 'इसी डिवाइस पर डेमो',
    subtitleWithMember: (name) =>
      `${name} के लिए इस ऐप में दर्ज आज के रिमाइंडर और जवाब।`,
    subtitleNoMember:
      'स्थानीय दिनचर्या देखने के लिए इस डिवाइस पर एक डेमो परिवार प्रोफ़ाइल चुनें।',
    demoNotice:
      'इसी डिवाइस पर डेमो: यहाँ दिखने वाली स्थितियाँ केवल इसी ब्राउज़र के टैप दर्शाती हैं। डेटा किसी दूसरे व्यक्ति के साथ साझा या सिंक नहीं होता और कोई बाहरी संदेश नहीं भेजा जाता।',
    emptyAria: 'खाली देखभाल स्थिति',
    noProfileHeading: 'अभी कोई परिवार प्रोफ़ाइल सेट नहीं है',
    noProfileBody:
      'यह डिवाइस दृश्य देखने के लिए देखभाल सेटअप में नाम लिखें या एक दवा रिमाइंडर जोड़ें।',
    allPausedHeading: 'सभी रिमाइंडर रुके हुए हैं',
    allPausedBody: (name) =>
      `${name} के सभी सहेजे गए रिमाइंडर अभी रुके हुए हैं। रिमाइंडर टैब में फिर से शुरू करें, नया रिमाइंडर जोड़ें, या देखभाल सेटअप खोलें।`,
    otherDaysHeading: 'आज के लिए कोई रिमाइंडर तय नहीं है',
    otherDaysBody: (name) =>
      `${name} के सक्रिय रिमाइंडर सप्ताह के दूसरे दिनों के लिए चुने गए हैं। समय-सारिणी देखने या बदलने के लिए रिमाइंडर खोलें।`,
    emptyRemindersHeading: 'अभी कोई रिमाइंडर तय नहीं है',
    emptyRemindersBody: (name) =>
      `${name} के लिए दवा रिमाइंडर जोड़ें या इस डिवाइस की डेमो प्रोफ़ाइल प्रबंधित करने के लिए देखभाल सेटअप खोलें।`,
    openCaregiverSetup: 'देखभाल सेटअप खोलें',
    caregiverSetup: 'देखभाल सेटअप',
    summaryAria: 'देखभाल सारांश',
    recordedActivityHeading: (name) => `${name} के लिए दर्ज गतिविधि`,
    noActiveScheduled: 'आज के लिए कोई सक्रिय रिमाइंडर तय नहीं है',
    summaryToday: (total) => `आज ${total} रिमाइंडर`,
    summaryTaken: (count) => `${count} “लिया गया” दर्ज`,
    summaryUpcoming: (count) => `${count} आगामी`,
    summaryDeferred: (count) => `${count} बाद में याद दिलाएं`,
    summaryNoResponse: (count) => `${count} अभी कोई जवाब नहीं`,
    openToday: 'आज खोलें',
    listHeading: 'समय के क्रम में आज के रिमाइंडर',
    localRecordNote: 'केवल इसी ब्राउज़र का रिकॉर्ड',
    responses: {
      takenAt: (time) =>
        `व्यक्ति द्वारा दर्ज जवाब: ${time} पर “लिया गया” टैप किया`,
      takenPlain: 'व्यक्ति द्वारा दर्ज जवाब: इस ऐप में “लिया गया” टैप किया',
      snoozedTime: (time, tappedAt) =>
        tappedAt
          ? `चुना गया रिमाइंडर समय: ${time} (${tappedAt} पर टैप)`
          : `चुना गया रिमाइंडर समय: ${time}`,
      snoozedPlain: 'उपयोगकर्ता ने “बाद में याद दिलाएं” चुना',
      upcomingAt: (time) => `${time} पर तय • आगामी रिमाइंडर`,
      dueUnanswered: (time) =>
        `${time} से समय पर • अभी कोई जवाब नहीं`,
      dueSnoozed: (time, originalTime) =>
        `अभी समय हो गया (${time} तक टाला गया • मूल समय ${originalTime})`,
      noResponse: 'अभी कोई जवाब नहीं',
    },
  },
  remindersList: {
    heading: 'रिमाइंडर',
    subtitle:
      'इस ब्राउज़र में सहेजे गए रिमाइंडर बदलें, रोकें या फिर से शुरू करें, या हटाएं।',
    addedByYouHeading: 'आपके द्वारा जोड़े गए',
    demoExamplesHeading: 'डेमो उदाहरण',
    countLabel: (count) => `${count} रिमाइंडर`,
    editBtn: 'बदलें',
    pauseBtn: 'रोकें',
    resumeBtn: 'फिर से शुरू करें',
    removeBtn: 'हटाएं',
    emptyAria: 'अभी कोई रिमाइंडर नहीं है',
    emptyHeading: 'अभी कोई रिमाइंडर नहीं है',
    emptyBody:
      'अपने निर्देशों से बोलकर या लिखकर अपना पहला दवा रिमाइंडर जोड़ें।',
    removeDialogTitle: 'यह रिमाइंडर हटाएं?',
    removeDialogBody: (medicine) =>
      `इससे ${medicine} इस डिवाइस से हट जाएगा।`,
    keepReminderBtn: 'रिमाइंडर रखें',
    pausedAnnouncement: (medicine) => `${medicine} को रोक दिया गया।`,
    resumedAnnouncement: (medicine) => `${medicine} फिर से सक्रिय किया गया।`,
    removedAnnouncement: (medicine) =>
      `${medicine} इस डिवाइस से हटा दिया गया।`,
    pausedSessionOnlyAnnouncement: (medicine) =>
      `${medicine} केवल इस सत्र की मेमोरी में रोका गया — ब्राउज़र स्टोरेज में सहेजा नहीं गया (पेज बंद करने पर बदलाव हट सकते हैं)।`,
    resumedSessionOnlyAnnouncement: (medicine) =>
      `${medicine} केवल इस सत्र की मेमोरी में फिर से सक्रिय किया गया — ब्राउज़र स्टोरेज में सहेजा नहीं गया (पेज बंद करने पर बदलाव हट सकते हैं)।`,
    removedSessionOnlyAnnouncement: (medicine) =>
      `${medicine} केवल इस सत्र की मेमोरी से हटाया गया — ब्राउज़र स्टोरेज में नहीं बदला गया (पेज बंद करने पर बदलाव हट सकते हैं)।`,
    viewHistoryBtn: 'इतिहास देखें',
  },
  history: {
    backToReminders: 'रिमाइंडर पर वापस जाएं',
    heading: 'इतिहास',
    localBadge: 'इसी ब्राउज़र में सहेजा गया',
    sessionOnlyBadge: 'केवल इस सत्र की मेमोरी',
    subtitle:
      'इस डिवाइस में सहेजे गए पिछले रिमाइंडर अवसर, सबसे नई तारीख़ से क्रम में।',
    localTruthNote:
      'यह सारा इतिहास केवल इसी ब्राउज़र में रहता है और किसी नियमित समय-सारिणी को बदलने या रोकने पर भी सुरक्षित रहता है। “लिया गया — उपयोगकर्ता द्वारा दर्ज” केवल आपके ऐप टैप को दिखाता है; यहाँ कोई स्कोर या चिकित्सीय निष्कर्ष नहीं दिखाया जाता।',
    todayWord: 'आज',
    yesterdayWord: 'कल',
    emptyAria: 'अभी कोई पिछला रिकॉर्ड नहीं है',
    emptyHeading: 'अभी कोई पिछला रिमाइंडर रिकॉर्ड नहीं है',
    emptyBody:
      'जब किसी तय रिमाइंडर का समय बीत जाएगा या आप “लिया गया” अथवा “बाद में याद दिलाएं” चुनेंगे, तो वे विवरण यहाँ तारीख़ के अनुसार दिखेंगे।',
    scheduledTimeLabel: (time) => `तय समय: ${time}`,
    takenReported: 'लिया गया — उपयोगकर्ता द्वारा दर्ज',
    takenReportedWithTime: (time) =>
      `लिया गया — उपयोगकर्ता द्वारा दर्ज (${time})`,
    remindLaterWithTime: (time) => `बाद में याद दिलाएं — ${time}`,
    noResponseYet: 'अभी कोई जवाब नहीं',
  },
  settings: {
    heading: 'सेटिंग्स और गोपनीयता',
    subtitle:
      'इस डिवाइस पर ऐप की भाषा, बोलकर बताए जाने वाले संकेत और डेमो डेटा प्रबंधित करें।',
    prefsAria: 'ऐप प्राथमिकताएं',
    languageLabel: 'ऐप की भाषा',
    languageDescEn:
      'English selected — interface labels are in English and voice input requests en-IN.',
    languageDescHi:
      'हिन्दी चुनी गई — इंटरफ़ेस लेबल हिन्दी में दिखेंगे और आवाज़ इनपुट hi-IN का अनुरोध करेगा।',
    englishBtn: 'English',
    hindiBtn: 'हिन्दी',
    spokenLabel: 'बोलकर संकेत',
    spokenDesc:
      'आवाज़ चरण के संक्षिप्त निर्देश, समीक्षा सारांश को पढ़कर सुनाने और डेमो रिमाइंडर संदेश बोलकर सुनाने की अनुमति दें।',
    speechSupportedNote: 'इस ब्राउज़र में बोलकर सुनाने की सुविधा उपलब्ध है।',
    speechUnsupportedNote:
      'इस ब्राउज़र में बोलकर सुनाना उपलब्ध नहीं है; सभी संदेश स्क्रीन पर दिखते रहेंगे।',
    notificationsLabel: 'ब्राउज़र सूचनाएँ (वैकल्पिक)',
    notificationsDesc:
      'चालू करने पर केवल “Dawa Dost का एक रिमाइंडर अभी समय पर है” जैसा सामान्य संदेश दिखेगा—इसमें दवा का नाम या खुराक नहीं होगी (सूचनाएँ डिवाइस की स्क्रीन या नोटिफ़िकेशन पैनल पर दिख सकती हैं)।',
    notificationsPermissionDefaultNote:
      'जब आप इसे चालू करेंगे तभी अनुमति माँगी जाएगी। टैब खुला रहने पर ऐप के भीतर के अलर्ट वैसे भी काम करते हैं।',
    notificationsPermissionGrantedOnNote:
      'अनुमति मिली हुई है। यह ब्राउज़र टैब खुला रहने पर ऐप के भीतर के अलर्ट और सामान्य ब्राउज़र सूचनाएँ (बिना दवा के नाम या खुराक के) दोनों काम करेंगी।',
    notificationsPermissionGrantedOffNote:
      'इस ब्राउज़र में अनुमति मिली हुई है, पर अभी बंद है। टैब खुला रहने पर ऐप के भीतर की रिमाइंडर स्क्रीन फिर भी खुलेगी।',
    notificationsPermissionDeniedNote:
      'आपके ब्राउज़र की सेटिंग्स में सूचनाओं की अनुमति बंद है। आप वहाँ से इसे कभी भी चालू कर सकते हैं; टैब खुला रहने पर ऐप के भीतर के अलर्ट काम करते रहेंगे।',
    notificationsUnsupportedNote:
      'इस ब्राउज़र में अलग से सूचनाएँ उपलब्ध नहीं हैं। टैब खुला रहने पर ऐप के भीतर की रिमाइंडर स्क्रीन फिर भी खुलेगी।',
    notificationsBlockedBadge: 'अवरुद्ध',
    notificationsUnavailableBadge: 'उपलब्ध नहीं',
    tabOpenLimitHeading: 'रिमाइंडर समय कैसे काम करता है',
    tabOpenLimitBody:
      'Dawa Dost सहेजे गए समय की जाँच केवल तब करता है जब यह ऐप ब्राउज़र टैब में खुला हो। टैब या ब्राउज़र बंद होने पर कोई अलर्ट नहीं आता।',
    onText: 'चालू',
    offText: 'बंद',
    aboutHeading: 'इस डिवाइस पर डेमो डेटा',
    aboutBody:
      'सहेजा गया सारा प्रोटोटाइप डेटा—जिसमें डेमो परिवार प्रोफ़ाइल, दवा रिमाइंडर, टैप किए गए जवाब और भाषा सेटिंग्स शामिल हैं—इस डिवाइस पर इसी ब्राउज़र की स्थानीय स्टोरेज में बिना एन्क्रिप्शन के सहेजा जाता है। इस ब्राउज़र का उपयोग करने वाला कोई भी व्यक्ति इसे देख सकता है। Dawa Dost का कोई बैकएंड नहीं है और यह सहेजा गया डेटा सिंक नहीं करता (आवाज़ इनपुट का विवरण नीचे देखें)।',
    voicePrivacyHeading: 'आवाज़ प्रविष्टि और माइक्रोफ़ोन गोपनीयता',
    voicePrivacyMicTitle: 'माइक्रोफ़ोन अनुमति कब माँगी जाती है',
    voicePrivacyMicBody:
      'पेज खुलते ही माइक्रोफ़ोन कभी अपने-आप चालू नहीं होता। बोलकर प्रविष्टि के दौरान Dawa Dost पहले स्पष्ट जानकारी दिखाता है और केवल आपके “बोलकर जारी रखें” चुनने (या रिमाइंडर स्क्रीन पर “बोलकर जवाब दें” दबाने) के बाद ही ब्राउज़र से अनुमति माँगता है। रोकने/रद्द करने, चरण पूरा होने या स्क्रीन छोड़ने पर सुनना तुरंत बंद हो जाता है।',
    voicePrivacySpeechTitle: 'आवाज़ की प्रोसेसिंग और स्टोरेज',
    voicePrivacySpeechBody:
      'आवाज़ की सुविधाएँ Dawa Dost के किसी निजी सर्वर के बजाय आपके ब्राउज़र की अंतर्निर्मित स्पीच पहचान (Web Speech API) का उपयोग करती हैं। आपके ब्राउज़र और ऑपरेटिंग सिस्टम के अनुसार, शब्दों को टेक्स्ट में बदलने के लिए बोली गई आवाज़ को ब्राउज़र या डिवाइस प्रदाता की स्पीच सेवा पर भेजा जा सकता है—Dawa Dost केवल डिवाइस पर ही प्रोसेसिंग की गारंटी नहीं दे सकता। Dawa Dost कच्चा ऑडियो रिकॉर्ड या सहेजता नहीं है और सहेजने से पहले हर पहचाने गए शब्द को समीक्षा के लिए दिखाता है।',
    voicePrivacyFallbackTitle: 'अनुमति बंद या सुविधा अनुपलब्ध होने पर',
    voicePrivacyFallbackBody:
      'यदि माइक्रोफ़ोन अनुमति अस्वीकार हो या आपका ब्राउज़र आवाज़ पहचान का समर्थन न करे, तो आप किसी भी समय “इसके बजाय लिखें” फ़ॉर्म से सभी विवरण दर्ज और संपादित कर सकते हैं।',
    voicePrivacyStatusLabel: 'ब्राउज़र में आवाज़ सुविधा की वर्तमान स्थिति',
    voiceStatusUnsupported:
      'इस ब्राउज़र में आवाज़ पहचान उपलब्ध नहीं है — लिखकर दर्ज करने की सुविधा हमेशा काम करती है।',
    voiceStatusGranted:
      'आवाज़ पहचान उपलब्ध • माइक्रोफ़ोन अनुमति अभी चालू है',
    voiceStatusDenied:
      'आवाज़ पहचान उपलब्ध • माइक्रोफ़ोन अनुमति बंद है (ब्राउज़र सेटिंग्स में चालू करें या लिखकर भरें)',
    voiceStatusPrompt:
      'आवाज़ पहचान उपलब्ध • “बोलकर जारी रखें” चुनने पर ही अनुमति माँगी जाएगी',
    voiceStatusUnknown:
      'आवाज़ पहचान उपलब्ध • “बोलकर जारी रखें” चुनने पर ब्राउज़र अनुमति पूछेगा',
    profileStatLabel: 'डेमो प्रोफ़ाइल',
    noneSet: 'कोई सेट नहीं',
    remindersStatLabel: 'सहेजे गए रिमाइंडर',
    spokenStatLabel: 'बोलकर संकेत',
    resetHeading: 'प्रोटोटाइप डेटा रीसेट करें',
    resetBody:
      'इस ब्राउज़र से स्थानीय डेमो प्रोफ़ाइल, सहेजे गए रिमाइंडर और प्राथमिकताएं हटाएं और Dawa Dost को शुरुआती स्वागत स्क्रीन पर वापस ले जाएं।',
    clearBtn: 'इस डिवाइस से डेमो डेटा हटाएं',
    clearDialogTitle: 'डेमो डेटा हटाएं?',
    clearDialogBody: (memberName, count) =>
      `इससे इस ब्राउज़र से स्थानीय डेमो प्रोफ़ाइल${memberName ? ` (${memberName})` : ''}, ${count} रिमाइंडर, और भाषा व बोलकर संकेत की प्राथमिकताएं हट जाएंगी, और ऐप स्वागत स्क्रीन पर वापस आ जाएगा।`,
    clearCorruptDialogBody:
      'इससे इस ब्राउज़र में मौजूद अपठनीय या असमर्थित डेटा हट जाएगा ताकि दवा दोस्त नए सिरे से शुरू कर सके, और ऐप स्वागत स्क्रीन पर वापस आ जाएगा।',
    clearConfirmBtn: 'डेमो डेटा हटाएं',
  },
  notifications: {
    dueBody: 'Dawa Dost का एक रिमाइंडर अभी समय पर है',
  },
  welcome: {
    headline: 'दैनिक दवा की दिनचर्या के लिए एक शांत आवाज़ साथी।',
    subtitle:
      'बोलकर या लिखकर अपने परिवार के सदस्य की तय दवा समय-सारिणी दर्ज करें, और ऐप के भीतर शांत रिमाइंडर पाएं जिन पर एक टैप में जवाब दे सकें।',
    chooseLangHeading: 'अपनी पसंदीदा भाषा चुनें',
    langGroupAria: 'ऐप की भाषा',
    englishTitle: 'English',
    englishDesc: 'अंग्रेज़ी में बोलकर संकेत और लेबल',
    hindiTitle: 'हिन्दी (Hindi)',
    hindiDesc: 'हिन्दी में रिमाइंडर बोलें और पढ़ें',
    hindiExampleLabel: 'हिन्दी आवाज़ उदाहरण',
    hindiExampleQuote: '“सुबह 8 बजे मेटफॉर्मिन 500 एमजी, 1 गोली”',
    switchLaterNote:
      'आप ऊपर दिए गए बटन या सेटिंग्स में कभी भी English और हिन्दी के बीच बदल सकते हैं।',
    continueBtn: 'आगे बढ़ें',
    languageSelectedAnnouncement: 'हिन्दी चुनी गई।',
  },
  caregiverSetup: {
    backAria: 'स्वागत और भाषा पर वापस जाएं',
    heading: 'आज आप किसकी मदद कर रहे हैं?',
    subtitle:
      'अपने परिवार के सदस्य का कोई सरल नाम या उपनाम लिखें, या सामान्य लेबल के साथ आगे बढ़ने के लिए छोड़ें।',
    nameLabel: 'परिवार के सदस्य का नाम या उपनाम (वैकल्पिक)',
    namePlaceholder: 'जैसे: माँ, पापा, दादी, या सुनीता',
    nameHint:
      'केवल एक सरल उपनाम — फ़ोन नंबर, पता, बीमारी, मेडिकल इतिहास या वास्तविक रोगी रिकॉर्ड की आवश्यकता नहीं है।',
    quickFillLabel: 'त्वरित सुझाव:',
    suggestionsAria: 'त्वरित नाम सुझाव',
    suggestions: ['माँ (सुनीता)', 'पापा (राजेश)', 'दादी'],
    storageNoteTitle: 'इस डिवाइस पर डेमो प्रोफ़ाइल',
    storageNoteBody:
      'यह प्रोटोटाइप इस डेमो प्रोफ़ाइल को इसी डिवाइस के मौजूदा ब्राउज़र में बिना एन्क्रिप्शन के सहेजता है (इस ब्राउज़र का उपयोग करने वाला कोई भी व्यक्ति इसे देख सकता है)। कुछ भी किसी सर्वर पर नहीं भेजा जाता।',
    continueBtn: 'आज पर आगे बढ़ें',
    skipBtn: 'अभी छोड़ें',
    neutralFallbackName: 'परिवार के सदस्य',
    chipSelectedAnnouncement: (name) => `नाम में ${name} भरा गया।`,
    orExploreDemo: 'इसके बजाय डेमो परिदृश्य लोड करें',
  },
  placeholder: {
    screenBadge: (num, total) => `स्क्रीन ${num} / ${total} • प्लेसहोल्डर`,
    alertTitle: 'फ़ाउंडेशन स्क्रीन प्लेसहोल्डर',
    alertBody: (title) =>
      `${title} के पूर्ण इंटरैक्शन और व्यवहार अगले चरण में जोड़े जाएंगे।`,
    welcomeTitle: 'स्वागत और भाषा',
    welcomeSummary:
      'शुरुआती परिचय और हिन्दी आवाज़ उदाहरण के साथ English / हिन्दी भाषा चयन।',
    welcomePreviewTag: 'फ़ाउंडेशन पूर्वावलोकन • द्विभाषी लक्ष्य',
    welcomePreviewText:
      'English और हिन्दी भाषा कार्ड तथा हिन्दी आवाज़ उदाहरण यहाँ दिखेंगे।',
    continueToSetup: 'देखभाल सेटअप पर जाएं',
    skipToToday: 'आज डैशबोर्ड पर जाएं',
    setupTitle: 'देखभाल सेटअप',
    setupSummary:
      'त्वरित सुझाव चिप्स और ब्राउज़र-आधारित डेमो स्टोरेज नोट के साथ वैकल्पिक नाम प्रविष्टि।',
    setupPreviewTag: 'फ़ाउंडेशन पूर्वावलोकन • फ़ॉर्म फ़ील्ड',
    setupFieldLabel: 'परिवार के सदस्य का नाम (वैकल्पिक)',
    setupFieldHint:
      'इंटरैक्टिव संपादन और त्वरित सुझाव चिप्स देखभाल सेटअप चरण में जोड़े जाएंगे।',
    continueToToday: 'आज पर आगे बढ़ें',
    skipForNow: 'अभी छोड़ें',
    actionsAria: 'प्लेसहोल्डर स्क्रीन नेविगेशन',
  },
  pwa: {
    offlineBannerTitle: 'आप ऑफ़लाइन हैं',
    offlineBannerBody:
      'सहेजे गए रिमाइंडर और टाइप करके जोड़ना इस ब्राउज़र में काम करते हैं; आवाज़ से इनपुट शायद उपलब्ध न हो।',
    updateReadyTitle: 'नया अपडेट उपलब्ध है',
    updateReadyBody: 'दवा दोस्त का नया संस्करण लोड करने के लिए तैयार है।',
    reloadToUpdateBtn: 'अपडेट के लिए रीलोड करें',
    addMethodOfflineNotice:
      'आप ऑफ़लाइन हैं। बिना इंटरनेट के आवाज़ से जोड़ना शायद काम न करे — आप नीचे “विवरण टाइप करें” का उपयोग कर सकते हैं।',
    addVoiceOfflineNotice:
      'आप ऑफ़लाइन हैं। बिना इंटरनेट के ब्राउज़र की आवाज़ पहचान शायद उपलब्ध न हो। यदि आवाज़ शुरू न हो तो “इसके बजाय टाइप करें” चुनें।',
    dueVoiceOfflineNotice:
      'आप ऑफ़लाइन हैं — आवाज़ से जवाब के लिए इंटरनेट की ज़रूरत हो सकती है। नीचे “दवा ले ली” या “बाद में याद दिलाएँ” चुनें।',
    installAppBtn: 'ऐप इंस्टॉल करें',
    installSuccessBanner: 'दवा दोस्त इस ब्राउज़र में इंस्टॉल हो गया है।',
    installDismissedBanner:
      'इंस्टॉल करने का अनुरोध रद्द किया गया। यदि समर्थित हो, तो आप बाद में ब्राउज़र मेनू से इंस्टॉल कर सकते हैं।',
    settingsHeading: 'ऑफ़लाइन उपयोग और इंस्टॉल',
    statusOnlinePill: 'ऑनलाइन',
    statusOfflinePill: 'ऑफ़लाइन',
    offlineCapabilitiesBody:
      'ऑफ़लाइन खुलने के लिए केवल ऐप की स्थिर फ़ाइलें (HTML, डिज़ाइन, आइकन और स्क्रिप्ट) ही कैश की जाती हैं। सहेजे गए रिमाइंडर, दवा के नाम, खुराक, ट्रांसक्रिप्ट और प्रोफ़ाइल ब्राउज़र के लोकल स्टोरेज में रहते हैं और सर्विस वर्कर कैश में कभी नहीं रखे जाते।',
    closedAppLimitationNote:
      'रिमाइंडर और बोलकर याद दिलाना तभी काम करते हैं जब दवा दोस्त इस ब्राउज़र में खुला हो — ऐप या ब्राउज़र बंद होने पर नहीं।',
    voiceOfflineSettingsNote:
      'सहेजे गए रिमाइंडर और टाइप करके जोड़ना ऑफ़लाइन भी काम करते हैं, जबकि आवाज़ इनपुट के लिए इंटरनेट कनेक्शन की ज़रूरत हो सकती है।',
    installedStatusNote:
      'इंस्टॉल किया गया ऐप व्यू सक्रिय है — दवा दोस्त एक अलग ऐप विंडो में चल रहा है।',
    installAvailableNote:
      'आपका ब्राउज़र इस डिवाइस पर तुरंत ऑफ़लाइन उपयोग के लिए दवा दोस्त इंस्टॉल करने की सुविधा दे रहा है।',
    installGuidanceNote:
      'इस समय यहाँ सीधे ब्राउज़र से इंस्टॉल विकल्प उपलब्ध नहीं है। इंस्टॉल करने के लिए अपने ब्राउज़र का मेनू खोलें और “ऐप इंस्टॉल करें” या “होम स्क्रीन पर जोड़ें” चुनें (यदि समर्थित हो)।',
    installCardAria: 'दवा दोस्त ऐप इंस्टॉल करें',
  },
  storage: {
    bannerAria: 'ब्राउज़र स्टोरेज सूचना',
    unavailableTitle: 'ब्राउज़र स्टोरेज उपलब्ध नहीं है',
    unavailableBody:
      'यह ब्राउज़र अभी स्थानीय स्टोरेज को रोक या सीमित कर रहा है। आप इस टैब में दवा दोस्त का उपयोग जारी रख सकते हैं, लेकिन बदलाव केवल मेमोरी में रहेंगे और पेज बंद करने पर हट सकते हैं।',
    fullTitle: 'ब्राउज़र स्टोरेज भर गया है',
    fullBody:
      'इस ब्राउज़र में संग्रहण स्थान समाप्त हो गया है, इसलिए नए बदलाव अभी लिखे नहीं जा सकते। अब किए गए बदलाव केवल इस सत्र की मेमोरी में रहेंगे और पेज बंद करने पर हट सकते हैं।',
    corruptJsonTitle: 'मौजूदा ब्राउज़र डेटा पढ़ा नहीं जा सका',
    corruptStructureTitle: 'मौजूदा ब्राउज़र डेटा क्षतिग्रस्त प्रतीत होता है',
    unsupportedSchemaTitle: 'मौजूदा डेटा किसी नए या असमर्थित फ़ॉर्मेट में है',
    partialInvalidTitle: (count) =>
      `${count} सहेजा गया आइटम ठीक से पढ़ा नहीं जा सका`,
    corruptPreservedBody:
      'दवा दोस्त ने इस ब्राउज़र में मौजूद पुराने डेटा को मिटाने या बदलने के बजाय बिना छुए छोड़ दिया है। आप चाहें तो पुराने डेटा को ऐसे ही छोड़कर यह सत्र मेमोरी में चला सकते हैं, या नया शुरू करने के लिए डेमो डेटा हटा सकते हैं।',
    partialPreservedBody: (count) =>
      `पढ़े जा सकने वाले विवरण इस सत्र में दिख रहे हैं, जबकि ${count} अपठनीय प्रविष्टि को ब्राउज़र स्टोरेज में बिना छुए छोड़ दिया गया है। डेमो डेटा हटाने तक नए बदलाव केवल मेमोरी में रहेंगे।`,
    sessionOnlyChangesNote:
      'इस सत्र के कुछ बदलाव अभी केवल मेमोरी में हैं और ब्राउज़र स्टोरेज में लिखे नहीं गए हैं; पेज बंद करने पर ये हट सकते हैं।',
    sessionUntouchedChip:
      'केवल सत्र मेमोरी • मौजूदा ब्राउज़र डेटा को बिना छुए छोड़ा गया है',
    keepUntouchedBtn: 'मौजूदा डेटा को बिना छुए रखें',
    keepUntouchedDoneBanner:
      'मौजूदा ब्राउज़र डेटा को बिना छुए छोड़ दिया गया है। इस सत्र के बदलाव केवल मेमोरी में रहेंगे और पेज बंद करने पर हट सकते हैं।',
    retrySaveBtn: 'फिर से सहेजें',
    retrySaveSuccessBanner:
      'बदलाव इस डिवाइस के ब्राउज़र स्टोरेज में सफलतापूर्वक सहेजे गए।',
    retrySaveFullBanner:
      'ब्राउज़र स्टोरेज अभी भी भरा हुआ है। बदलाव केवल इस सत्र की मेमोरी में हैं और पेज बंद करने पर हट सकते हैं।',
    retrySaveUnavailableBanner:
      'ब्राउज़र स्टोरेज अभी भी उपलब्ध नहीं है। बदलाव केवल इस सत्र की मेमोरी में हैं और पेज बंद करने पर हट सकते हैं।',
    clearCorruptConfirmTitle: 'इस ब्राउज़र से संग्रहीत डेटा हटाएं?',
    clearCorruptConfirmBody:
      'इससे इस ब्राउज़र में मौजूद अपठनीय डेटा हट जाएगा ताकि दवा दोस्त इस डिवाइस पर नए सिरे से शुरू कर सके। इसे पूर्ववत नहीं किया जा सकता।',
    clearSuccessBanner: 'इस ब्राउज़र से संग्रहीत डेटा हटा दिया गया।',
    settingsCardHeading: 'ब्राउज़र स्टोरेज स्थिति',
    statusHealthyLabel: 'इस ब्राउज़र में उपलब्ध (स्कीमा v1)',
    statusUnavailableLabel: 'अवरुद्ध या अनुपलब्ध — केवल सत्र मेमोरी',
    statusFullLabel: 'स्टोरेज भरा हुआ — केवल सत्र मेमोरी',
    statusCorruptLabel:
      'अपठनीय डेटा बिना छुए छोड़ा गया — केवल सत्र मेमोरी',
    settingsHealthyBody:
      'आपकी स्थानीय डेमो प्रोफ़ाइल, रिमाइंडर समय-सारिणी, अवसर रिकॉर्ड और भाषा प्राथमिकताएं इसी ब्राउज़र में एक संस्करणबद्ध स्थानीय फ़ॉर्मेट में सहेजी जाती हैं।',
    settingsFallbackBody:
      'जब स्टोरेज अनुपलब्ध हो, भरा हो, या पुराने अपठनीय डेटा को बिना छुए छोड़े हुए हो, तब आपके बदलाव केवल इस सत्र की मेमोरी में रहते हैं और पेज बंद करने पर हट सकते हैं।',
  },
};

function mergeWithFallback<T extends Record<string, unknown>>(
  base: T,
  override: DeepPartial<T>,
): T {
  const result: Record<string, unknown> = {};
  for (const key of Object.keys(base)) {
    const baseVal = base[key];
    const overrideVal = (override as Record<string, unknown>)[key];

    if (overrideVal === undefined || overrideVal === '') {
      result[key] = baseVal;
    } else if (
      baseVal &&
      typeof baseVal === 'object' &&
      !Array.isArray(baseVal) &&
      overrideVal &&
      typeof overrideVal === 'object' &&
      !Array.isArray(overrideVal)
    ) {
      result[key] = mergeWithFallback(
        baseVal as Record<string, unknown>,
        overrideVal as DeepPartial<Record<string, unknown>>,
      );
    } else {
      result[key] = overrideVal;
    }
  }
  return result as T;
}

const HI_MESSAGES: Messages = mergeWithFallback(en, hi);

/**
 * Returns the complete typed translation dictionary for the given language,
 * falling back to English automatically for any missing key.
 */
export function getMessages(language: AppLanguage): Messages {
  return language === 'hi' ? HI_MESSAGES : en;
}

/**
 * Translates known system provenance labels into the active UI language
 * while passing through custom user strings untouched.
 */
export function translateSourceLabel(
  messages: Messages,
  sourceLabel: string,
): string {
  const normalized = sourceLabel.trim();
  if (normalized === 'Entered by you') return messages.sourceLabels.enteredByYou;
  if (normalized === 'Entered by voice')
    return messages.sourceLabels.enteredByVoice;
  if (
    normalized === 'Demo entry • Sample schedule' ||
    normalized === 'Demo entry • Entered by you'
  ) {
    return messages.sourceLabels.demoSample;
  }
  return sourceLabel;
}

export function getStatusLabel(
  messages: Messages,
  variant: ReminderResponseStatus | 'active' | 'paused' | 'demo',
): string {
  return messages.status[variant];
}
