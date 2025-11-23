import { useEffect } from "react";
import flatpickr from "flatpickr";
import "flatpickr/dist/flatpickr.css";
import Label from "./Label";
import { CalenderIcon } from "../../icons";
import Hook = flatpickr.Options.Hook;
import DateOption = flatpickr.Options.DateOption;

type PropsType = {
  id: string;
  onChange?: Hook | Hook[];
  defaultDate?: DateOption;
  label?: string;
  placeholder?: string;
  minYear?: number;
  maxYear?: number;
};

export default function YearPicker({
  id,
  onChange,
  label,
  defaultDate,
  placeholder,
  minYear,
  maxYear,
}: PropsType) {
  useEffect(() => {
    const flatPickr = flatpickr(`#${id}`, {
      mode: "single",
      static: true,
      dateFormat: "Y",
      defaultDate,
      onChange,
      minDate: minYear ? `${minYear}-01-01` : undefined,
      maxDate: maxYear ? `${maxYear}-12-31` : undefined,
      onReady: function (_selectedDates, _dateStr, instance) {
        // Hide the day and month selectors, show only year
        const calendarContainer = instance.calendarContainer;
        if (calendarContainer) {
          const daysContainer = calendarContainer.querySelector(".flatpickr-days");
          const monthDropdown = calendarContainer.querySelector(".flatpickr-monthDropdown-months");

          if (daysContainer instanceof HTMLElement) {
            daysContainer.style.display = "none";
          }
          if (monthDropdown instanceof HTMLElement) {
            monthDropdown.style.display = "none";
          }
        }
      },
      onMonthChange: function (_selectedDates, _dateStr, instance) {
        // When year is selected, set to January 1st and close
        instance.setDate(new Date(instance.currentYear, 0, 1), true);
        instance.close();
      },
      onYearChange: function (_selectedDates, _dateStr, instance) {
        // When year is changed, set to January 1st and close
        instance.setDate(new Date(instance.currentYear, 0, 1), true);
        instance.close();
      },
    });

    return () => {
      if (!Array.isArray(flatPickr)) {
        flatPickr.destroy();
      }
    };
  }, [onChange, id, defaultDate, minYear, maxYear]);

  return (
    <div>
      {label && <Label htmlFor={id}>{label}</Label>}
      <div className="relative">
        <input
          id={id}
          placeholder={placeholder || "Select year"}
          className="h-11 w-full rounded-lg border appearance-none px-4 py-2.5 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-hidden focus:ring-3  dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30  bg-transparent text-gray-800 border-gray-300 focus:border-brand-300 focus:ring-brand-500/20 dark:border-gray-700  dark:focus:border-brand-800"
        />
        <span className="absolute text-gray-500 -translate-y-1/2 pointer-events-none right-3 top-1/2 dark:text-gray-400">
          <CalenderIcon className="size-6" />
        </span>
      </div>
    </div>
  );
}