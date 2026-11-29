import type { RefObject } from 'react';
import { useTranslation } from '../i18n/useTranslation';
import { normalizeWeekdays, WEEKDAY_ORDER } from '../lib/repeat';
import type {
  DraftReminderRepeat,
  ReminderRepeatType,
  WeekdayKey,
} from '../types/reminder';
import { Icon } from './Icon';

export interface RepeatScheduleFieldProps {
  idPrefix: string;
  value: DraftReminderRepeat | undefined;
  onChange: (next: DraftReminderRepeat) => void;
  onBlurField?: () => void;
  error?: string;
  firstRadioRef?: RefObject<HTMLInputElement | null>;
  firstDayRef?: RefObject<HTMLInputElement | null>;
}

/**
 * Reusable explicit repeat-schedule selector (`Once`, `Every day`, `Selected days of the week`)
 * with zero preselection or inference, matching Stitch Calm Care design tokens.
 */
export function RepeatScheduleField({
  idPrefix,
  value,
  onChange,
  onBlurField,
  error,
  firstRadioRef,
  firstDayRef,
}: RepeatScheduleFieldProps) {
  const { t, isHindi } = useTranslation();

  const selectedType = value?.type;
  const selectedDays = normalizeWeekdays(value?.daysOfWeek);

  const noteId = `${idPrefix}-note`;
  const multiNoteId = `${idPrefix}-multi-note`;
  const errorId = `${idPrefix}-error`;
  const describedBy = error
    ? `${noteId} ${multiNoteId} ${errorId}`
    : `${noteId} ${multiNoteId}`;

  const options: ReadonlyArray<{
    type: ReminderRepeatType;
    title: string;
    description: string;
  }> = [
    {
      type: 'once',
      title: t.repeat.once,
      description: t.repeat.onceDesc,
    },
    {
      type: 'daily',
      title: t.repeat.everyDay,
      description: t.repeat.everyDayDesc,
    },
    {
      type: 'weekly',
      title: t.repeat.selectedDays,
      description: t.repeat.selectedDaysDesc,
    },
  ];

  const handleSelectType = (nextType: ReminderRepeatType) => {
    onBlurField?.();
    if (nextType === 'weekly') {
      onChange({
        type: 'weekly',
        daysOfWeek: selectedDays,
      });
      return;
    }
    onChange({
      type: nextType,
    });
  };

  const handleToggleDay = (day: WeekdayKey) => {
    onBlurField?.();
    const nextSet = new Set<WeekdayKey>(selectedDays);
    if (nextSet.has(day)) {
      nextSet.delete(day);
    } else {
      nextSet.add(day);
    }
    onChange({
      type: 'weekly',
      daysOfWeek: WEEKDAY_ORDER.filter((item) => nextSet.has(item)),
    });
  };

  return (
    <fieldset
      aria-describedby={describedBy}
      aria-invalid={error ? 'true' : undefined}
      className="flex flex-col gap-sm w-full min-w-0 border-0 p-0 m-0"
    >
      <legend className="font-label text-label-md text-on-surface mb-xs max-w-full [overflow-wrap:anywhere]">
        {t.repeat.fieldLabel}
      </legend>

      <div className="flex flex-col gap-xs min-w-0">
        <p id={noteId} className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
          {t.repeat.instructionNote}
        </p>
        <p id={multiNoteId} className="font-body text-body-sm text-outline [overflow-wrap:anywhere]">
          {t.repeat.multipleTimesNote}
        </p>
      </div>

      <div className="flex flex-col gap-sm pt-xs min-w-0">
        {options.map((option, index) => {
          const isChecked = selectedType === option.type;
          const radioId = `${idPrefix}-option-${option.type}`;
          return (
            <label
              key={option.type}
              htmlFor={radioId}
              className={`min-h-[56px] w-full min-w-0 rounded-md border px-md sm:px-lg py-sm sm:py-md flex items-start gap-sm sm:gap-md cursor-pointer transition-colors duration-state-change focus-within:ring-2 focus-within:ring-secondary focus-within:ring-offset-2 focus-within:ring-offset-surface ${
                isChecked
                  ? 'bg-primary-container/55 border-primary'
                  : error
                    ? 'bg-surface-container-lowest border-destructive'
                    : 'bg-surface-container-lowest border-outline-variant hover:border-primary/60'
              }`}
            >
              <input
                ref={index === 0 ? firstRadioRef : undefined}
                id={radioId}
                type="radio"
                name={`${idPrefix}-repeat-type`}
                value={option.type}
                checked={isChecked}
                onChange={() => handleSelectType(option.type)}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={`mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded-full border-2 shrink-0 transition-colors duration-state-change ${
                  isChecked
                    ? 'border-primary bg-primary text-on-primary'
                    : 'border-outline-variant bg-surface-container-lowest'
                }`}
              >
                {isChecked ? (
                  <span className="w-2 h-2 rounded-full bg-on-primary" />
                ) : null}
              </span>

              <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                <span
                  className={`font-title text-title-sm text-on-surface min-w-0 [overflow-wrap:anywhere] ${
                    isHindi ? 'font-devanagari' : ''
                  }`}
                >
                  {option.title}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant min-w-0 [overflow-wrap:anywhere]">
                  {option.description}
                </span>
              </div>
            </label>
          );
        })}
      </div>

      {selectedType === 'weekly' ? (
        <fieldset className="mt-xs min-w-0 rounded-md bg-surface-container-low border border-outline-variant p-sm sm:p-md flex flex-col gap-sm">
          <legend className="font-label text-label-sm text-on-surface px-1 max-w-full [overflow-wrap:anywhere]">
            {t.repeat.daysGroupLabel}
          </legend>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(3.75rem,1fr))] sm:grid-cols-7 gap-xs min-w-0">
            {WEEKDAY_ORDER.map((day, index) => {
              const isDayChecked = selectedDays.includes(day);
              const dayId = `${idPrefix}-day-${day}`;
              const dayLabels = t.repeat.weekdays[day];
              return (
                <label
                  key={day}
                  htmlFor={dayId}
                  className={`min-h-[44px] min-w-0 px-xs py-xs rounded-md border font-label text-label-sm flex items-center justify-center text-center cursor-pointer select-none transition-colors duration-state-change focus-within:ring-2 focus-within:ring-secondary focus-within:ring-offset-1 ${
                    isDayChecked
                      ? 'bg-primary text-on-primary border-primary shadow-whisper'
                      : 'bg-surface-container-lowest text-on-surface border-outline-variant hover:border-primary/60'
                  } ${isHindi ? 'font-devanagari' : ''}`}
                >
                  <input
                    ref={index === 0 ? firstDayRef : undefined}
                    id={dayId}
                    type="checkbox"
                    aria-label={dayLabels.full}
                    checked={isDayChecked}
                    onChange={() => handleToggleDay(day)}
                    className="sr-only"
                  />
                  <span className="min-w-0 [overflow-wrap:anywhere]">{dayLabels.short}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      {error ? (
        <div
          id={errorId}
          role="alert"
          className="flex items-start gap-xs font-body text-body-sm text-destructive"
        >
          <Icon name="info" className="w-4 h-4 mt-0.5 text-destructive shrink-0" />
          <span className="min-w-0 [overflow-wrap:anywhere]">{error}</span>
        </div>
      ) : null}
    </fieldset>
  );
}
