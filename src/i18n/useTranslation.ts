import { useAppState } from '../context/AppStateContext';
import { getMessages, type Messages } from './translations';
import type { AppLanguage } from '../types/reminder';

/**
 * Convenience hook returning the resolved typed translation dictionary (`t`),
 * active language (`language`), and language setters from AppStateContext.
 */
export function useTranslation(): {
  t: Messages;
  language: AppLanguage;
  isHindi: boolean;
  setLanguage: (lang: AppLanguage) => void;
  toggleLanguage: () => void;
} {
  const { state, setLanguage, toggleLanguage } = useAppState();
  const language = state.preferences.language;
  return {
    t: getMessages(language),
    language,
    isHindi: language === 'hi',
    setLanguage,
    toggleLanguage,
  };
}
