import { ChevronDownIcon } from "@/icons";
import type React from "react";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";

interface Option {
  value: string;
  text: string;
}

interface MultiSelectProps {
  label?: string;
  options: Option[];
  defaultSelected?: string[];
  value?: string[];
  onChange?: (selected: string[]) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  isOptionEqual?: (option: Option, value: string) => boolean;
  getOptionLabel?: (option: Option) => string;
}

const MultiSelect: React.FC<MultiSelectProps> = ({
  label,
  options,
  defaultSelected = [],
  value,
  onChange,
  disabled = false,
  placeholder = "Select options",
  className = "",
  isOptionEqual = (option, val) => option.value === val,
  getOptionLabel = (option) => option.text,
}) => {
  const isControlled = value !== undefined;
  const [internalSelected, setInternalSelected] = useState<string[]>(defaultSelected);
  const selectedOptions = isControlled ? value! : internalSelected;

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const optionRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [menuStyles, setMenuStyles] = useState<{ top: number; left: number; width: number } | null>(null);

  const updateSelection = (newSelected: string[]) => {
    if (!isControlled) setInternalSelected(newSelected);
    onChange?.(newSelected);
  };

  const updatePosition = () => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    setMenuStyles({
      top: rect.bottom + (window.scrollY ?? window.pageYOffset),
      left: rect.left + (window.scrollX ?? window.pageXOffset),
      width: rect.width,
    });
  };

  const toggleDropdown = () => {
    if (disabled) return;
    if (!isOpen) {
      updatePosition();
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  // outside click (works with portal)
  useEffect(() => {
    if (!isOpen) return;
    const handleMousedown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (containerRef.current?.contains(target as Node) || dropdownRef.current?.contains(target as Node)) {
        return;
      }
      setIsOpen(false);
    };
    document.addEventListener("mousedown", handleMousedown);
    return () => document.removeEventListener("mousedown", handleMousedown);
  }, [isOpen]);

  // reposition on resize/scroll while open
  useEffect(() => {
    if (!isOpen) return;
    const onResize = () => updatePosition();
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onResize, true);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onResize, true);
    };
  }, [isOpen]);

  const handleSelect = (optionValue: string) => {
    const newSelected = selectedOptions.some(v => options.some(o => isOptionEqual(o, v) && isOptionEqual(o, optionValue))) ? selectedOptions.filter((v) => v !== optionValue)
      : [...selectedOptions, optionValue];
    updateSelection(newSelected);
  };

  const removeOption = (optionValue: string) => {
    updateSelection(selectedOptions.filter((v) => v !== optionValue));
  };

  return (
    <div className={`w-full ${className}`} ref={containerRef}>
      {label && (
        <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
          {label}
        </label>
      )}

      <div className="relative inline-block w-full">
        <div
          ref={triggerRef}
          tabIndex={disabled ? -1 : 0}
          role="combobox"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-disabled={disabled}
          onClick={toggleDropdown}
          className={`relative z-20 cursor-pointer`}
        >
          <div
            className={`mb-2 flex min-h-11 rounded-lg border border-gray-300 py-1.5 pl-3 pr-3 shadow-theme-xs outline-hidden transition focus:border-brand-300 focus:shadow-focus-ring dark:border-gray-700 dark:bg-gray-900 dark:focus:border-brand-300 ${disabled ? "opacity-50 cursor-not-allowed bg-gray-50 dark:bg-gray-800" : ""
              }`}
          >
            <div className="flex flex-wrap flex-auto gap-2">
              {selectedOptions.length > 0 ? (
                selectedOptions.map((val) => {
                  const opt = options.find((o) => isOptionEqual(o, val));
                  const text = opt ? getOptionLabel(opt) : val; return (
                    <div
                      key={val}
                      className="group flex items-center justify-center rounded-full border-[0.7px] border-transparent bg-gray-100 py-1 pl-2.5 pr-2 text-sm text-gray-800 hover:border-gray-200 dark:bg-gray-800 dark:text-white/90 dark:hover:border-gray-800"
                    >
                      <span className="flex-initial max-w-full">{text}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!disabled) removeOption(val);
                        }}
                        disabled={disabled}
                        className="pl-2 text-gray-500 cursor-pointer group-hover:text-gray-400 dark:text-gray-400 disabled:cursor-not-allowed"
                        aria-label={`Remove ${text}`}
                      >
                        <svg
                          className="fill-current"
                          width="14"
                          height="14"
                          viewBox="0 0 14 14"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M3.40717 4.46881C3.11428 4.17591 3.11428 3.70104 3.40717 3.40815C3.70006 3.11525 4.17494 3.11525 4.46783 3.40815L6.99943 5.93975L9.53095 3.40822C9.82385 3.11533 10.2987 3.11533 10.5916 3.40822C10.8845 3.70112 10.8845 4.17599 10.5916 4.46888L8.06009 7.00041L10.5916 9.53193C10.8845 9.82482 10.8845 10.2997 10.5916 10.5926C10.2987 10.8855 9.82385 10.8855 9.53095 10.5926L6.99943 8.06107L4.46783 10.5927C4.17494 10.8856 3.70006 10.8856 3.40717 10.5927C3.11428 10.2998 3.11428 9.8249 3.40717 9.53201L5.93877 7.00041L3.40717 4.46881Z"
                          />
                        </svg>
                      </button>
                    </div>
                  );
                })
              ) : (
                <div className="w-full h-full p-1 pr-2 text-sm text-gray-400 dark:text-white/30 pointer-events-none">
                  {placeholder}
                </div>
              )}
            </div>

            <div className="flex items-center self-start py-1 px-2 w-7">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleDropdown();
                }}
                disabled={disabled}
                className="w-5 h-5 text-gray-700 outline-hidden cursor-pointer focus:outline-hidden dark:text-gray-400 disabled:cursor-not-allowed"
                aria-label="Toggle options"
              >
                <ChevronDownIcon
                  className={`size-5 transition-transform ${isOpen ? "rotate-180" : ""}`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Dropdown (portal) */}
        {typeof document !== "undefined" && menuStyles && isOpen
          ? createPortal(
            <div
              ref={dropdownRef}
              style={{
                position: "absolute",
                top: `${menuStyles.top}px`,
                left: `${menuStyles.left}px`,
                width: `${menuStyles.width}px`,
                zIndex: 99999,
              }}
              className="mt-1 max-h-60 overflow-auto rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-sm"
              role="listbox"
              aria-label={label}
              onClick={(e) => e.stopPropagation()}
            >
              {options.map((option, index) => {
                const isSelected = selectedOptions.includes(option.value);
                return (
                  <div
                    key={index}
                    ref={(el) => { optionRefs.current[index] = el; }}
                    className={`
                      cursor-pointer px-3 py-2 text-sm transition
                      ${isSelected
                        ? "bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400"
                        : "text-gray-800 dark:text-white/90 hover:bg-gray-50 dark:hover:bg-gray-800"
                      }
                    `}
                    onClick={() => handleSelect(option.value)}
                    role="option"
                    aria-selected={isSelected}
                  >
                    {getOptionLabel(option)}
                  </div>
                );
              })}
            </div>,
            document.body
          )
          : null}
      </div>
    </div>
  );
};

export default MultiSelect;
