import type { AppLanguage, TimeOfDayGroup } from '../types/reminder';

const VALID_DATE_KEY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const VALID_TIME_24_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

/**
 * Formats a Date as a local calendar date key ("YYYY-MM-DD") using the device's local timezone.
 */
export function getLocalTodayDateKey(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Validates that a string is a real calendar "YYYY-MM-DD" local date.
 */
export function isValidDateKey(value: string): boolean {
  const match = value.trim().match(VALID_DATE_KEY_RE);
  if (!match) return false;
  const year = Number.parseInt(match[1] ?? '', 10);
  const month = Number.parseInt(match[2] ?? '', 10);
  const day = Number.parseInt(match[3] ?? '', 10);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const check = new Date(year, month - 1, day);
  return (
    check.getFullYear() === year &&
    check.getMonth() === month - 1 &&
    check.getDate() === day
  );
}

/**
 * Returns true if `dateKey` ("YYYY-MM-DD") is strictly earlier than today in local device time.
 */
export function isDateInPast(
  dateKey: string,
  now: Date = new Date(),
): boolean {
  if (!isValidDateKey(dateKey)) return false;
  return dateKey.trim() < getLocalTodayDateKey(now);
}

/**
 * Returns true if the local (`dateKey`, `time24`) combination is at or before the current local clock time.
 */
export function isDateTimeInPast(
  dateKey: string,
  time24: string,
  now: Date = new Date(),
): boolean {
  if (!isValidDateKey(dateKey) || !VALID_TIME_24_RE.test(time24.trim())) {
    return false;
  }
  const normalizedDate = dateKey.trim();
  const todayKey = getLocalTodayDateKey(now);
  if (normalizedDate < todayKey) return true;
  if (normalizedDate > todayKey) return false;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  return timeToMinutes(time24.trim()) <= nowMinutes;
}

/**
 * Parses a local "YYYY-MM-DD" date key (and optional "HH:MM") into a device-local Date
 * without UTC conversion or fixed 24-hour epoch arithmetic.
 */
export function parseDateKeyToLocalDate(
  dateKey: string,
  time24?: string,
): Date | null {
  if (!isValidDateKey(dateKey)) return null;
  const [yStr, mStr, dStr] = dateKey.trim().split('-');
  const year = Number.parseInt(yStr ?? '', 10);
  const month = Number.parseInt(mStr ?? '', 10);
  const day = Number.parseInt(dStr ?? '', 10);

  let hours = 0;
  let minutes = 0;
  if (time24 && VALID_TIME_24_RE.test(time24.trim())) {
    const [hStr, minStr] = time24.trim().split(':');
    hours = Number.parseInt(hStr ?? '0', 10);
    minutes = Number.parseInt(minStr ?? '0', 10);
  }

  return new Date(year, month - 1, day, hours, minutes, 0, 0);
}

/**
 * Advances a local "YYYY-MM-DD" date key by `offsetDays` using the device's calendar
 * (`Date(year, month, day + offset)`), never a fixed 24-hour millisecond interval.
 */
export function addDaysToDateKey(dateKey: string, offsetDays: number): string {
  const local = parseDateKeyToLocalDate(dateKey);
  if (!local) return dateKey;
  const shifted = new Date(
    local.getFullYear(),
    local.getMonth(),
    local.getDate() + offsetDays,
  );
  return getLocalTodayDateKey(shifted);
}

/**
 * Returns the later of two "YYYY-MM-DD" calendar keys.
 */
export function maxDateKey(a: string, b: string): string {
  return a >= b ? a : b;
}

/**
 * Formats a local "YYYY-MM-DD" date key cleanly without timezone shifting.
 */
export function formatDateKeyDisplay(
  dateKey: string,
  language: AppLanguage = 'en',
): string {
  const localDate = parseDateKeyToLocalDate(dateKey);
  if (!localDate) return '—';
  try {
    return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(localDate);
  } catch {
    return dateKey;
  }
}

/**
 * Formats a compact local date label (e.g. "29 Nov" or "Mon, 29 Nov") for occurrence lists.
 */
export function formatDateKeyCompactDisplay(
  dateKey: string,
  language: AppLanguage = 'en',
): string {
  const localDate = parseDateKeyToLocalDate(dateKey);
  if (!localDate) return '—';
  try {
    return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }).format(localDate);
  } catch {
    return dateKey;
  }
}

/**
 * Formats a 24-hour "HH:MM" string into 12-hour format (e.g. "8:00 AM", "1:30 PM").
 */
export function formatTime12Hour(time24: string): string {
  if (!time24 || !time24.includes(':')) return '—';
  const [hourStr, minuteStr] = time24.split(':');
  const parsedHour = Number.parseInt(hourStr, 10);
  if (Number.isNaN(parsedHour) || !minuteStr) return '—';
  const period = parsedHour >= 12 ? 'PM' : 'AM';
  const hour12 = parsedHour % 12 || 12;
  return `${hour12}:${minuteStr} ${period}`;
}

/**
 * Classifies a 24-hour "HH:MM" reminder time into Morning, Afternoon, or Evening.
 */
export function getTimeOfDayGroup(time24: string): TimeOfDayGroup {
  const hour = Number.parseInt(time24.split(':')[0] ?? '8', 10);
  if (Number.isNaN(hour) || hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}

/**
 * Converts a 24-hour "HH:MM" string to total minutes since midnight for reliable sorting.
 */
export function timeToMinutes(time24: string): number {
  const [hourStr = '0', minStr = '0'] = time24.split(':');
  const hours = Number.parseInt(hourStr, 10);
  const mins = Number.parseInt(minStr, 10);
  if (Number.isNaN(hours) || Number.isNaN(mins)) return 0;
  return hours * 60 + mins;
}

/**
 * Returns a calm time-of-day greeting based on the local clock hour.
 */
export function getGreetingForHour(hour = new Date().getHours()): string {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/**
 * Parses only unambiguous clock times (e.g., "8:00 AM", "1:30 p.m.", "8 AM", "14:30")
 * into 24-hour "HH:MM" for `<input type="time">`.
 * Returns "" for ambiguous or non-clock phrases so the app never guesses.
 */
export function parseExplicitTimeTo24Hour(rawText: string): string {
  const trimmed = rawText.trim();
  if (!trimmed) return '';

  // Match explicit 12-hour format with AM/PM (e.g. "8:00 AM", "1:30 p.m.", "9 AM")
  const match12 = trimmed.match(
    /^(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)$/i,
  );
  if (match12) {
    const hourRaw = Number.parseInt(match12[1] ?? '', 10);
    const minuteRaw = match12[2] ? Number.parseInt(match12[2], 10) : 0;
    const meridiem = (match12[3] ?? '').replace(/\./g, '').toLowerCase();

    if (
      Number.isNaN(hourRaw) ||
      Number.isNaN(minuteRaw) ||
      hourRaw < 1 ||
      hourRaw > 12 ||
      minuteRaw < 0 ||
      minuteRaw > 59
    ) {
      return '';
    }

    let hour24 = hourRaw % 12;
    if (meridiem === 'pm') {
      hour24 += 12;
    }

    return `${String(hour24).padStart(2, '0')}:${String(minuteRaw).padStart(2, '0')}`;
  }

  // Match strict 24-hour "HH:MM" (only unambiguous hours >= 13 or 00, or leading-zero 00-09 from time input)
  const match24 = trimmed.match(/^(\d{2}):(\d{2})$/);
  if (match24) {
    const hour24 = Number.parseInt(match24[1] ?? '', 10);
    const minute = Number.parseInt(match24[2] ?? '', 10);
    if (
      Number.isNaN(hour24) ||
      Number.isNaN(minute) ||
      hour24 < 0 ||
      hour24 > 23 ||
      minute < 0 ||
      minute > 59
    ) {
      return '';
    }
    return `${String(hour24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  }

  return '';
}

/**
 * Extracts a single clearly spoken clock time from common English or Hindi
 * reminder phrases. It accepts only explicit AM/PM, 24-hour values, or a
 * Hindi day-part (for example, "Should be 9:00 a.m." or "सुबह 9 बजे").
 * Ambiguous times such as "9 o'clock" stay empty for the user to choose.
 */
export function parseSpokenTimeTo24Hour(rawText: string): string {
  let phrase = rawText
    .trim()
    .replace(/^[\s"'“”‘’.,!?।]+|[\s"'“”‘’!?।]+$/g, '')
    .replace(
      /^(?:(?:it\s+)?should\s+be|(?:the\s+)?(?:reminder\s+)?time\s+(?:should\s+be|is)|(?:the\s+)?reminder\s+is|set\s+(?:it\s+)?for|at|around)\s+/i,
      '',
    )
    .replace(/\b(am|pm)\.$/i, '$1')
    .trim();

  const directTime = parseExplicitTimeTo24Hour(phrase);
  if (directTime) return directTime;

  // Normalize Devanagari digits while preserving the original transcript for display.
  phrase = phrase.replace(/[०-९]/g, (digit) =>
    String('०१२३४५६७८९'.indexOf(digit)),
  );
  const hindiTime = phrase.match(
    /^(सुबह|प्रातः|सवेरे|दोपहर|शाम|रात)\s*(\d{1,2})(?::(\d{2}))?\s*(?:बजे)?$/u,
  );
  if (!hindiTime) return '';

  const dayPart = hindiTime[1];
  const hour = Number.parseInt(hindiTime[2] ?? '', 10);
  const minute = Number.parseInt(hindiTime[3] ?? '0', 10);
  if (
    hour < 1 ||
    hour > 12 ||
    (hour === 12 && dayPart !== 'दोपहर') ||
    minute < 0 ||
    minute > 59
  ) {
    return '';
  }

  let hour24: number;
  if (dayPart === 'सुबह' || dayPart === 'प्रातः' || dayPart === 'सवेरे') {
    hour24 = hour % 12;
  } else if (dayPart === 'दोपहर') {
    if (hour === 12) {
      hour24 = 12;
    } else if (hour <= 4) {
      hour24 = hour + 12;
    } else {
      return '';
    }
  } else if (dayPart === 'शाम') {
    if (hour < 5) return '';
    hour24 = hour + 12;
  } else {
    if (hour < 7) return '';
    hour24 = hour + 12;
  }
  return `${String(hour24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

/**
 * Formats the current local clock time into 12-hour format (e.g. "7:05 PM").
 */
export function formatCurrentTime12Hour(date = new Date()): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return formatTime12Hour(`${hours}:${minutes}`);
}

/**
 * Returns true if the 24-hour "HH:MM" time is strictly later than the current local clock time today.
 */
export function isTimeInFutureToday(time24: string, now = new Date()): boolean {
  if (!/^\d{2}:\d{2}$/.test(time24)) return false;
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  return timeToMinutes(time24) > currentMinutes;
}
