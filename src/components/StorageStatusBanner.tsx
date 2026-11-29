import { useRef, useState } from 'react';
import { useAppState } from '../context/AppStateContext';
import { useTranslation } from '../i18n/useTranslation';
import { ActionFeedbackBanner, type ActionFeedbackVariant } from './ActionFeedbackBanner';
import { Button } from './Button';
import { ConfirmDialog } from './ConfirmDialog';
import { Icon } from './Icon';

/**
 * Accessible storage status and recovery banner rendered when browser localStorage
 * is unavailable, full, or holding unreadable/incompatible stored data.
 */
export function StorageStatusBanner() {
  const {
    storageHealth,
    keepExistingStorageUntouched,
    retryPersistStorage,
    clearDemoData,
  } = useAppState();
  const { t } = useTranslation();

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [feedback, setFeedback] = useState<{
    variant: ActionFeedbackVariant;
    message: string;
  } | null>(null);
  const clearBtnRef = useRef<HTMLButtonElement | null>(null);

  const handleConfirmClear = () => {
    setConfirmClearOpen(false);
    const nextHealth = clearDemoData();
    if (nextHealth.mode === 'ok') {
      setFeedback({
        variant: 'success',
        message: t.storage.clearSuccessBanner,
      });
    } else if (nextHealth.mode === 'full') {
      setFeedback({
        variant: 'warning',
        message: t.storage.retrySaveFullBanner,
      });
    } else {
      setFeedback({
        variant: 'warning',
        message: t.storage.retrySaveUnavailableBanner,
      });
    }
  };

  if (storageHealth.mode === 'ok') {
    if (!feedback) return null;
    return (
      <ActionFeedbackBanner
        variant={feedback.variant}
        message={feedback.message}
        onDismiss={() => setFeedback(null)}
      />
    );
  }

  if (storageHealth.mode === 'corrupt') {
    const corruptTitle =
      storageHealth.reason === 'corrupt_json'
        ? t.storage.corruptJsonTitle
        : storageHealth.reason === 'unsupported_schema'
          ? t.storage.unsupportedSchemaTitle
          : storageHealth.reason === 'partial_invalid'
            ? t.storage.partialInvalidTitle(storageHealth.skippedEntriesCount)
            : t.storage.corruptStructureTitle;

    const corruptBody =
      storageHealth.reason === 'partial_invalid'
        ? t.storage.partialPreservedBody(storageHealth.skippedEntriesCount)
        : t.storage.corruptPreservedBody;

    return (
      <div className="flex flex-col gap-sm">
        {feedback ? (
          <ActionFeedbackBanner
            variant={feedback.variant}
            message={feedback.message}
            onDismiss={() => setFeedback(null)}
          />
        ) : null}

        {storageHealth.userAcknowledgedKeepUntouched ? (
          <div
            role="status"
            aria-label={t.storage.bannerAria}
            className="rounded-lg bg-warning-container/40 border border-outline-variant px-lg py-md flex flex-wrap items-center justify-between gap-sm shadow-whisper"
          >
            <div className="flex items-start gap-sm min-w-0 flex-1">
              <Icon
                name="devices"
                className="w-5 h-5 text-on-warning-container shrink-0 mt-0.5"
              />
              <div className="flex flex-col gap-0.5 min-w-0">
                <p className="font-label text-label-md font-semibold text-on-surface [overflow-wrap:anywhere]">
                  {t.storage.sessionUntouchedChip}
                </p>
                {storageHealth.hasSessionOnlyChanges ? (
                  <p className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
                    {t.storage.sessionOnlyChangesNote}
                  </p>
                ) : null}
              </div>
            </div>

            <Button
              ref={clearBtnRef}
              type="button"
              variant="secondary"
              size="md"
              leadingIcon="delete"
              onClick={() => setConfirmClearOpen(true)}
            >
              {t.settings.clearConfirmBtn}
            </Button>
          </div>
        ) : (
          <div
            role="alert"
            aria-label={t.storage.bannerAria}
            className="rounded-lg bg-warning-container/55 border border-outline-variant px-lg py-md flex flex-col gap-md shadow-whisper"
          >
            <div className="flex items-start gap-sm min-w-0">
              <Icon
                name="info"
                className="w-5 h-5 text-on-warning-container shrink-0 mt-0.5"
              />
              <div className="flex flex-col gap-xs min-w-0">
                <p className="font-title text-title-sm text-on-surface [overflow-wrap:anywhere]">
                  {corruptTitle}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
                  {corruptBody}
                </p>
                {storageHealth.hasSessionOnlyChanges ? (
                  <p className="font-body text-body-sm font-medium text-on-surface [overflow-wrap:anywhere]">
                    {t.storage.sessionOnlyChangesNote}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-sm">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => {
                  keepExistingStorageUntouched();
                  setFeedback({
                    variant: 'neutral',
                    message: t.storage.keepUntouchedDoneBanner,
                  });
                }}
                className="w-full sm:w-auto"
              >
                {t.storage.keepUntouchedBtn}
              </Button>

              <Button
                ref={clearBtnRef}
                type="button"
                variant="destructive"
                size="md"
                leadingIcon="delete"
                onClick={() => setConfirmClearOpen(true)}
                className="w-full sm:w-auto"
              >
                {t.settings.clearConfirmBtn}
              </Button>
            </div>
          </div>
        )}

        <ConfirmDialog
          open={confirmClearOpen}
          title={t.storage.clearCorruptConfirmTitle}
          description={t.storage.clearCorruptConfirmBody}
          confirmLabel={t.settings.clearConfirmBtn}
          cancelLabel={t.common.cancel}
          onCancel={() => setConfirmClearOpen(false)}
          onConfirm={handleConfirmClear}
          returnFocusRef={clearBtnRef}
        />
      </div>
    );
  }

  const isFull = storageHealth.mode === 'full';

  return (
    <div className="flex flex-col gap-sm">
      {feedback ? (
        <ActionFeedbackBanner
          variant={feedback.variant}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      ) : null}

      <div
        role="alert"
        aria-label={t.storage.bannerAria}
        className="rounded-lg bg-warning-container/55 border border-outline-variant px-lg py-md flex flex-col gap-md shadow-whisper"
      >
        <div className="flex items-start gap-sm min-w-0">
          <Icon
            name="info"
            className="w-5 h-5 text-on-warning-container shrink-0 mt-0.5"
          />
          <div className="flex flex-col gap-xs min-w-0">
            <p className="font-title text-title-sm text-on-surface [overflow-wrap:anywhere]">
              {isFull ? t.storage.fullTitle : t.storage.unavailableTitle}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
              {isFull ? t.storage.fullBody : t.storage.unavailableBody}
            </p>
            {storageHealth.hasSessionOnlyChanges ? (
              <p className="font-body text-body-sm font-medium text-on-surface [overflow-wrap:anywhere]">
                {t.storage.sessionOnlyChangesNote}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-sm">
          <Button
            type="button"
            variant="secondary"
            size="md"
            leadingIcon="refresh"
            onClick={() => {
              const result = retryPersistStorage();
              if (result.persisted) {
                setFeedback({
                  variant: 'success',
                  message: t.storage.retrySaveSuccessBanner,
                });
              } else {
                setFeedback({
                  variant: 'warning',
                  message:
                    result.issue === 'full'
                      ? t.storage.retrySaveFullBanner
                      : t.storage.retrySaveUnavailableBanner,
                });
              }
            }}
            className="w-full sm:w-auto"
          >
            {t.storage.retrySaveBtn}
          </Button>

          {isFull ? (
            <Button
              ref={clearBtnRef}
              type="button"
              variant="destructive"
              size="md"
              leadingIcon="delete"
              onClick={() => setConfirmClearOpen(true)}
              className="w-full sm:w-auto"
            >
              {t.settings.clearConfirmBtn}
            </Button>
          ) : null}
        </div>
      </div>

      <ConfirmDialog
        open={confirmClearOpen}
        title={t.storage.clearCorruptConfirmTitle}
        description={t.storage.clearCorruptConfirmBody}
        confirmLabel={t.settings.clearConfirmBtn}
        cancelLabel={t.common.cancel}
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={handleConfirmClear}
        returnFocusRef={clearBtnRef}
      />
    </div>
  );
}
