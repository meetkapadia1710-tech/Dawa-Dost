import type { AppLanguage } from '../types/reminder';

export type SpeechOutputStatus = 'idle' | 'speaking' | 'unsupported' | 'error';

/**
 * Checks safely whether the browser exposes the Web Speech synthesis API.
 * Never touches the microphone or records audio.
 */
export function isSpeechOutputSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.speechSynthesis?.speak === 'function' &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

/**
 * Maps app language setting to a BCP-47 speech synthesis locale tag.
 */
export function getSpeechOutputLang(language: AppLanguage): string {
  return language === 'hi' ? 'hi-IN' : 'en-IN';
}

/**
 * Selects an installed browser synthesis voice matching the selected language
 * when available, without failing if voices have not loaded yet.
 */
export function findPreferredSpeechVoice(
  language: AppLanguage,
): SpeechSynthesisVoice | null {
  if (!isSpeechOutputSupported()) return null;

  try {
    const voices = window.speechSynthesis.getVoices();
    if (!Array.isArray(voices) || voices.length === 0) return null;

    const targetPrefix = language === 'hi' ? 'hi' : 'en';
    const exactLocale = getSpeechOutputLang(language).toLowerCase();

    return (
      voices.find((v) => v.lang.toLowerCase() === exactLocale) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(`${targetPrefix}-`)) ??
      voices.find((v) => v.lang.toLowerCase() === targetPrefix) ??
      null
    );
  } catch {
    return null;
  }
}

/**
 * Stops any ongoing browser speech output safely.
 */
export function cancelBrowserSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore speech synthesis cancellation errors.
  }
}
