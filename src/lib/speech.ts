import { getMessages } from '../i18n/translations';
import { WEEKDAY_ORDER } from './repeat';
import { getLocalTodayDateKey, isValidDateKey } from './time';
import type {
  AppLanguage,
  DraftReminderRepeat,
  WeekdayKey,
} from '../types/reminder';

export interface SpeechRecognitionAlternativeLike {
  readonly transcript: string;
  readonly confidence: number;
}

export interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: SpeechRecognitionAlternativeLike | undefined;
}

export interface SpeechRecognitionResultListLike {
  readonly length: number;
  [index: number]: SpeechRecognitionResultLike | undefined;
}

export interface SpeechRecognitionEventLike {
  readonly resultIndex?: number;
  readonly results: SpeechRecognitionResultListLike;
}

export interface SpeechRecognitionErrorEventLike {
  readonly error: string;
  readonly message?: string;
}

export interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

export type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

export type SpeechErrorStatus = 'mic-denied' | 'no-speech' | 'recognition-error';

export type VoiceCaptureState =
  | 'permission-intro'
  | 'ready'
  | 'listening'
  | 'review'
  | 'unsupported'
  | SpeechErrorStatus;

export type MicrophonePermissionStatus =
  | 'prompt'
  | 'granted'
  | 'denied'
  | 'unknown';

interface SpeechWindow extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

/**
 * Returns the browser's native SpeechRecognition constructor if available.
 */
export function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as SpeechWindow;
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

/**
 * Passively queries microphone permission state when the Permissions API is
 * available. Never prompts the user or opens a microphone stream.
 */
export async function queryMicrophonePermission(): Promise<MicrophonePermissionStatus> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.permissions ||
    typeof navigator.permissions.query !== 'function'
  ) {
    return 'unknown';
  }

  try {
    const status = await navigator.permissions.query({
      name: 'microphone' as PermissionName,
    });
    if (
      status.state === 'granted' ||
      status.state === 'denied' ||
      status.state === 'prompt'
    ) {
      return status.state;
    }
    return 'unknown';
  } catch {
    return 'unknown';
  }
}

/**
 * Maps synchronous exceptions thrown by SpeechRecognition.start() to standard
 * Web Speech API error codes.
 */
export function getSpeechStartErrorCode(error: unknown): string {
  const name =
    error instanceof DOMException || error instanceof Error
      ? error.name
      : '';
  if (
    name === 'NotAllowedError' ||
    name === 'PermissionDeniedError' ||
    name === 'SecurityError'
  ) {
    return 'not-allowed';
  }
  if (name === 'NotFoundError' || name === 'NotReadableError') {
    return 'audio-capture';
  }
  return 'recognition-error';
}

/**
 * Maps app language preference to a BCP-47 speech recognition locale.
 */
export function getSpeechRecognitionLang(language: AppLanguage): string {
  return language === 'hi' ? 'hi-IN' : 'en-IN';
}

export const LOW_SPEECH_CONFIDENCE_THRESHOLD = 0.6;

export interface ExtractedSpeechTranscripts {
  finalTranscript: string;
  interimTranscript: string;
  /** Real confidence in `(0, 1]` reported by the browser speech engine, or `null` when unavailable. */
  confidence: number | null;
}

/**
 * Normalizes a speech alternative's confidence ONLY when the engine provides a real score
 * strictly inside `(0, 1]`. Returns `null` when omitted, NaN, out-of-range, or sentinel `0`
 * so Dawa Dost never invents a confidence value.
 */
export function extractValidSpeechConfidence(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return null;
  }
  if (value <= 0 || value > 1) {
    return null;
  }
  return value;
}

/**
 * Returns true only when the browser actually reported a confidence score below the clarity threshold.
 */
export function isLowSpeechConfidence(confidence: number | null): boolean {
  return confidence !== null && confidence < LOW_SPEECH_CONFIDENCE_THRESHOLD;
}

/**
 * Extracts raw final and interim transcripts without translating, autocorrecting,
 * or rewriting mixed-language words, plus genuine confidence if reported by the browser.
 */
export function extractSpeechTranscripts(
  results: SpeechRecognitionResultListLike,
): ExtractedSpeechTranscripts {
  const finalParts: string[] = [];
  const interimParts: string[] = [];
  const validConfidences: number[] = [];

  for (let i = 0; i < results.length; i += 1) {
    const result = results[i];
    const alternative = result?.[0];
    if (!result || !alternative || typeof alternative.transcript !== 'string') {
      continue;
    }
    const raw = alternative.transcript;
    if (result.isFinal) {
      finalParts.push(raw);
      const validConf = extractValidSpeechConfidence(alternative.confidence);
      if (validConf !== null) {
        validConfidences.push(validConf);
      }
    } else {
      interimParts.push(raw);
    }
  }

  return {
    finalTranscript: finalParts.join(' ').trim(),
    interimTranscript: interimParts.join(' ').trim(),
    confidence:
      validConfidences.length > 0 ? Math.min(...validConfidences) : null,
  };
}

/**
 * Maps Web Speech API error codes to calm, localized recovery states.
 */
export function classifySpeechError(
  errorCode: string,
  language: AppLanguage = 'en',
): {
  status: SpeechErrorStatus;
  title: string;
  message: string;
} {
  const errors = getMessages(language).addVoice.errors;

  switch (errorCode) {
    case 'not-allowed':
    case 'service-not-allowed':
      return {
        status: 'mic-denied',
        ...errors['mic-denied'],
      };
    case 'no-speech':
      return {
        status: 'no-speech',
        ...errors['no-speech'],
      };
    case 'audio-capture':
      return {
        status: 'recognition-error',
        ...errors['audio-capture'],
      };
    case 'network':
      return {
        status: 'recognition-error',
        ...errors.network,
      };
    case 'language-not-supported':
      return {
        status: 'recognition-error',
        ...errors['language-not-supported'],
      };
    default:
      return {
        status: 'recognition-error',
        ...errors.default,
      };
  }
}

export type ReminderVoiceCommand = 'taken' | 'remind_later';

function normalizeVoiceCommandTranscript(raw: string): string {
  return raw
    .trim()
    .toLocaleLowerCase()
    .replace(/^[\s"'“”‘’.,!?।]+|[\s"'“”‘’.,!?।]+$/g, '')
    .replace(/\s+/g, ' ');
}

const ENGLISH_TAKEN_COMMANDS = new Set<string>(['taken']);

const ENGLISH_REMIND_LATER_COMMANDS = new Set<string>([
  'remind me later',
  'remind later',
]);

const HINDI_TAKEN_COMMANDS = new Set<string>([
  'लिया गया',
  'लिया',
  'ले लिया',
  'ले लिया है',
  'मैंने ले लिया',
  'दवा ले ली',
  'दवा ले ली है',
  'टेकन',
  'liya gaya',
  'le liya',
  'taken',
]);

const HINDI_REMIND_LATER_COMMANDS = new Set<string>([
  'बाद में याद दिलाएं',
  'बाद में याद दिलाएँ',
  'बाद में याद दिलाओ',
  'बाद में याद दिलाना',
  'बाद में याद दिलाए',
  'बाद में याद दिलाये',
  'बाद में',
  'रिमाइंड मी लेटर',
  'baad mein yaad dilaen',
  'remind me later',
  'remind later',
]);

const ALL_TAKEN_COMMANDS = new Set<string>([
  ...ENGLISH_TAKEN_COMMANDS,
  ...HINDI_TAKEN_COMMANDS,
]);

const ALL_REMIND_LATER_COMMANDS = new Set<string>([
  ...ENGLISH_REMIND_LATER_COMMANDS,
  ...HINDI_REMIND_LATER_COMMANDS,
]);

/**
 * Matches only clear, explicit voice response commands ("Taken" / "Remind me later"
 * across English, Hindi, or mixed-language transcripts).
 * Never guesses on unclear, partial, or negated phrases.
 */
export function matchReminderVoiceCommand(
  transcript: string,
  _language?: AppLanguage,
): ReminderVoiceCommand | null {
  const normalized = normalizeVoiceCommandTranscript(transcript);
  if (!normalized) return null;

  if (ALL_TAKEN_COMMANDS.has(normalized)) return 'taken';
  if (ALL_REMIND_LATER_COMMANDS.has(normalized)) return 'remind_later';
  return null;
}

const ENGLISH_ONCE_REPEAT_PHRASES = new Set<string>([
  'once',
  'only once',
  'just once',
  'one time',
  'single time',
]);

const ENGLISH_DAILY_REPEAT_PHRASES = new Set<string>([
  'every day',
  'everyday',
  'daily',
  'each day',
]);

const ENGLISH_WEEKLY_SELECTOR_PHRASES = new Set<string>([
  'selected days',
  'selected days of the week',
  'specific days',
  'specific days of the week',
  'choose days',
  'days of the week',
]);

const HINDI_ONCE_REPEAT_PHRASES = new Set<string>([
  'एक बार',
  'केवल एक बार',
  'सिर्फ एक बार',
  'सिर्फ़ एक बार',
  'बस एक बार',
  'ek baar',
  'sirf ek baar',
  'once',
  'only once',
]);

const HINDI_DAILY_REPEAT_PHRASES = new Set<string>([
  'हर दिन',
  'रोज़',
  'रोज',
  'रोजाना',
  'रोज़ाना',
  'प्रतिदिन',
  'हर रोज़',
  'हर रोज',
  'har din',
  'roz',
  'rozana',
  'every day',
  'everyday',
  'daily',
]);

const HINDI_WEEKLY_SELECTOR_PHRASES = new Set<string>([
  'सप्ताह के चुने हुए दिन',
  'सप्ताह के निश्चित दिन',
  'चुने हुए दिन',
  'निश्चित दिन',
  'saptah ke chune hue din',
  'chune hue din',
  'selected days',
  'selected days of the week',
]);

const ENGLISH_WEEKDAY_TOKENS: Record<string, WeekdayKey> = {
  mon: 'mon',
  monday: 'mon',
  mondays: 'mon',
  tue: 'tue',
  tues: 'tue',
  tuesday: 'tue',
  tuesdays: 'tue',
  wed: 'wed',
  wednesday: 'wed',
  wednesdays: 'wed',
  thu: 'thu',
  thur: 'thu',
  thurs: 'thu',
  thursday: 'thu',
  thursdays: 'thu',
  fri: 'fri',
  friday: 'fri',
  fridays: 'fri',
  sat: 'sat',
  saturday: 'sat',
  saturdays: 'sat',
  sun: 'sun',
  sunday: 'sun',
  sundays: 'sun',
};

const HINDI_WEEKDAY_TOKENS: Record<string, WeekdayKey> = {
  ...ENGLISH_WEEKDAY_TOKENS,
  सोम: 'mon',
  सोमवार: 'mon',
  सोमवारों: 'mon',
  मंगल: 'tue',
  मंगलवार: 'tue',
  बुध: 'wed',
  बुधवार: 'wed',
  गुरु: 'thu',
  गुरुवार: 'thu',
  गुरूवार: 'thu',
  वीरवार: 'thu',
  बृहस्पतिवार: 'thu',
  शुक्र: 'fri',
  शुक्रवार: 'fri',
  शनि: 'sat',
  शनिवार: 'sat',
  रवि: 'sun',
  रविवार: 'sun',
  इतवार: 'sun',
  som: 'mon',
  somwar: 'mon',
  somvaar: 'mon',
  mangal: 'tue',
  mangalwar: 'tue',
  mangalvaar: 'tue',
  budh: 'wed',
  budhwar: 'wed',
  budhvaar: 'wed',
  guru: 'thu',
  guruwar: 'thu',
  guruvaar: 'thu',
  shukra: 'fri',
  shukrawar: 'fri',
  shukravaar: 'fri',
  shani: 'sat',
  shaniwar: 'sat',
  shanivaar: 'sat',
  ravi: 'sun',
  raviwar: 'sun',
  ravivaar: 'sun',
  itwar: 'sun',
};

const ENGLISH_WEEKDAY_CONNECTORS = new Set<string>([
  'and',
  '&',
  'on',
  'every',
  'only',
]);

const HINDI_WEEKDAY_CONNECTORS = new Set<string>([
  'और',
  'तथा',
  'को',
  'हर',
  'केवल',
  'सिर्फ',
  'सिर्फ़',
  'aur',
  'ko',
  'har',
  ...ENGLISH_WEEKDAY_CONNECTORS,
]);

const ALL_ONCE_REPEAT_PHRASES = new Set<string>([
  ...ENGLISH_ONCE_REPEAT_PHRASES,
  ...HINDI_ONCE_REPEAT_PHRASES,
]);

const ALL_DAILY_REPEAT_PHRASES = new Set<string>([
  ...ENGLISH_DAILY_REPEAT_PHRASES,
  ...HINDI_DAILY_REPEAT_PHRASES,
]);

const ALL_WEEKLY_SELECTOR_PHRASES = new Set<string>([
  ...ENGLISH_WEEKLY_SELECTOR_PHRASES,
  ...HINDI_WEEKLY_SELECTOR_PHRASES,
]);

function extractExplicitSpokenWeekdays(
  normalizedTranscript: string,
): WeekdayKey[] | null {
  const cleaned = normalizedTranscript
    .replace(/[,/&|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return null;

  const tokens = cleaned.split(' ');
  const matchedDays = new Set<WeekdayKey>();
  for (const token of tokens) {
    const weekday = HINDI_WEEKDAY_TOKENS[token];
    if (weekday) {
      matchedDays.add(weekday);
      continue;
    }
    if (HINDI_WEEKDAY_CONNECTORS.has(token)) {
      continue;
    }
    return null;
  }

  if (matchedDays.size === 0) return null;
  return WEEKDAY_ORDER.filter((day) => matchedDays.has(day));
}

/**
 * Matches only clear, unambiguous spoken repeat schedules against the three
 * supported choices (`once`, `daily`, `weekly` + explicit weekday list) across
 * English, Hindi, and mixed English/Hindi phrases.
 * Returns `null` for multi-dose, interval, or ambiguous phrases so Dawa Dost
 * never guesses or approximates medical instructions.
 */
export function matchSpokenRepeatSchedule(
  transcript: string,
  _language?: AppLanguage,
): DraftReminderRepeat | null {
  const normalized = normalizeVoiceCommandTranscript(transcript);
  if (!normalized) return null;

  if (ALL_ONCE_REPEAT_PHRASES.has(normalized)) {
    return { type: 'once' };
  }
  if (ALL_DAILY_REPEAT_PHRASES.has(normalized)) {
    return { type: 'daily' };
  }
  if (ALL_WEEKLY_SELECTOR_PHRASES.has(normalized)) {
    return { type: 'weekly', daysOfWeek: [] };
  }

  const explicitDays = extractExplicitSpokenWeekdays(normalized);
  if (explicitDays && explicitDays.length > 0) {
    return { type: 'weekly', daysOfWeek: explicitDays };
  }

  return null;
}

const MEAL_DOSE_COUNTS: Record<string, number> = {
  '0': 0,
  zero: 0,
  '1': 1,
  one: 1,
  '2': 2,
  two: 2,
  '3': 3,
  three: 3,
  '4': 4,
  four: 4,
  '5': 5,
  five: 5,
};

/**
 * Converts only a complete, explicit breakfast/lunch/dinner count into the
 * conventional breakfast-lunch-dinner shorthand. The original transcript
 * should remain visible so the person can verify the reformatted value.
 */
export function parseExplicitMealDoseSchedule(transcript: string): string | null {
  const normalized = transcript
    .toLocaleLowerCase()
    .replace(/[.,;:!?।]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!normalized) return null;

  const mealPattern =
    /\b(zero|one|two|three|four|five|0|1|2|3|4|5)\s*(?:(?:times?|doses?|tablets?|pills?|capsules?)\s*)?(?:at\s+)?(?:the\s+)?(breakfast|lunch|dinner)\b/gi;
  const counts: Partial<Record<'breakfast' | 'lunch' | 'dinner', number>> = {};
  let remaining = normalized;
  let matches = 0;

  remaining = remaining.replace(mealPattern, (_match, rawCount: string, meal: string) => {
    if (Object.hasOwn(counts, meal)) {
      counts[meal as 'breakfast' | 'lunch' | 'dinner'] = Number.NaN;
    } else {
      counts[meal as 'breakfast' | 'lunch' | 'dinner'] = MEAL_DOSE_COUNTS[rawCount];
    }
    matches += 1;
    return ' ';
  });

  const hasOnlyConnectors = remaining
    .replace(/\b(?:and|then|in|at|the|time|times|dose|doses|daily|every)\b/g, ' ')
    .replace(/[\s,;:./&+-]+/g, '')
    .length === 0;
  if (
    matches !== 3 ||
    !hasOnlyConnectors ||
    counts.breakfast === undefined ||
    counts.lunch === undefined ||
    counts.dinner === undefined ||
    !Number.isFinite(counts.breakfast) ||
    !Number.isFinite(counts.lunch) ||
    !Number.isFinite(counts.dinner)
  ) {
    return null;
  }

  return `${counts.breakfast}-${counts.lunch}-${counts.dinner}`;
}

const MONTH_NAME_MAP: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
  जनवरी: 1,
  फ़रवरी: 2,
  फरवरी: 2,
  मार्च: 3,
  अप्रैल: 4,
  मई: 5,
  जून: 6,
  जुलाई: 7,
  अगस्त: 8,
  सितंबर: 9,
  सितम्बर: 9,
  अक्टूबर: 10,
  अक्तूबर: 10,
  नवंबर: 11,
  नवम्बर: 11,
  दिसंबर: 12,
  दिसम्बर: 12,
};

function buildDateKeyIfValid(
  year: number,
  month: number,
  day: number,
): string | null {
  const candidate = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return isValidDateKey(candidate) ? candidate : null;
}

/**
 * Parses only unambiguous spoken calendar dates ("today", "tomorrow", YYYY-MM-DD,
 * or explicit day + named month in EN/HI) into a local "YYYY-MM-DD" key.
 * Returns null for ambiguous inputs (like bare weekdays, "next week", or slash dates)
 * and never shifts omitted years forward silently.
 */
export function parseExplicitSpokenDate(
  transcript: string,
  _language?: AppLanguage,
  now: Date = new Date(),
): string | null {
  const normalized = normalizeVoiceCommandTranscript(transcript)
    .replace(/,/g, ' ')
    .replace(/(\d+)(st|nd|rd|th)\b/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) return null;

  if (normalized === 'today' || normalized === 'आज' || normalized === 'aaj') {
    return getLocalTodayDateKey(now);
  }

  if (
    normalized === 'tomorrow' ||
    normalized === 'कल' ||
    normalized === 'आने वाला कल' ||
    normalized === 'kal' ||
    normalized === 'aane wala kal'
  ) {
    const tomorrow = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
    );
    return getLocalTodayDateKey(tomorrow);
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(normalized)) {
    return isValidDateKey(normalized) ? normalized : null;
  }

  // Strip unambiguous optional connectors like "on" or "तारीख" / "को"
  const compact = normalized
    .replace(/^(on|from|starting)\s+/i, '')
    .replace(/\s+(को|तारीख|से)$/i, '')
    .trim();

  // Pattern 1: "<day> <monthName> [year]" (e.g. "5 december 2026", "30 नवंबर")
  const dayMonthMatch = compact.match(
    /^(\d{1,2})\s+([^\d\s]+)(?:\s+(\d{4}))?$/,
  );
  if (dayMonthMatch) {
    const day = Number.parseInt(dayMonthMatch[1] ?? '', 10);
    const monthToken = (dayMonthMatch[2] ?? '').toLocaleLowerCase();
    const month = MONTH_NAME_MAP[monthToken];
    const year = dayMonthMatch[3]
      ? Number.parseInt(dayMonthMatch[3], 10)
      : now.getFullYear();
    if (month) {
      return buildDateKeyIfValid(year, month, day);
    }
  }

  // Pattern 2: "<monthName> <day> [year]" (e.g. "december 5 2026", "नवंबर 30")
  const monthDayMatch = compact.match(
    /^([^\d\s]+)\s+(\d{1,2})(?:\s+(\d{4}))?$/,
  );
  if (monthDayMatch) {
    const monthToken = (monthDayMatch[1] ?? '').toLocaleLowerCase();
    const day = Number.parseInt(monthDayMatch[2] ?? '', 10);
    const month = MONTH_NAME_MAP[monthToken];
    const year = monthDayMatch[3]
      ? Number.parseInt(monthDayMatch[3], 10)
      : now.getFullYear();
    if (month) {
      return buildDateKeyIfValid(year, month, day);
    }
  }

  return null;
}
