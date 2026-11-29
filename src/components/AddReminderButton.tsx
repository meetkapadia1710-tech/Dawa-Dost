import { useAppState } from '../context/AppStateContext';
import { useTranslation } from '../i18n/useTranslation';
import { ROUTES } from '../routes/screens';
import { ButtonLink, type ButtonSize } from './Button';

export interface AddReminderButtonProps {
  size?: ButtonSize;
  fullWidth?: boolean;
  pill?: boolean;
  className?: string;
}

/**
 * Reusable in-flow Add reminder action that clears any prior draft reminder
 * and routes directly to the input-method chooser without floating overlays.
 */
export function AddReminderButton({
  size = 'md',
  fullWidth = false,
  pill = true,
  className = '',
}: AddReminderButtonProps) {
  const { setDraftReminder } = useAppState();
  const { t } = useTranslation();

  return (
    <ButtonLink
      to={ROUTES.addMethod}
      state={{ freshAdd: true }}
      onClick={() => setDraftReminder(null)}
      variant="primary"
      size={size}
      pill={pill}
      fullWidth={fullWidth}
      leadingIcon="mic"
      className={className}
    >
      {t.common.addReminder}
    </ButtonLink>
  );
}
