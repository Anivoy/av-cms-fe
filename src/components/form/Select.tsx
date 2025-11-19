import { ChevronDownIcon, XMarkIcon } from "@/icons";
import { useState, useRef, useEffect, useLayoutEffect } from "react";

interface Option {
  value: string;
  label: string;
}

type BaseSelectProps = {
  label?: string;
  options: Option[];
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  disabled?: boolean;
  size?: "xs" | "sm" | "md";
  clearable?: boolean;
  className?: string;
  maxDropdownFallback?: number;
};

type SelectProps =
  | (BaseSelectProps & {
    returnObject?: false;
    clearable?: false;
    onChange?: (value: string) => void;
  })
  | (BaseSelectProps & {
    returnObject?: false;
    clearable: true;
    onChange?: (value: string | null) => void;
  })
  | (BaseSelectProps & {
    returnObject: true;
    clearable?: false;
    onChange?: (value: Option) => void;
  })
  | (BaseSelectProps & {
    returnObject: true;
    clearable: true;
    onChange?: (value: Option | null) => void;
  });

const Select: React.FC<SelectProps> = ({
  label,
  options,
  value,
  defaultValue,
  onChange,
  returnObject,
  placeholder = "Select an option",
  disabled = false,
  clearable = false,
  size = "sm",
  className = "",
  maxDropdownFallback = 120,
}) => {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const selectedValue = isControlled ? value : internalValue;

  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);

  // placement state: 'bottom' (default) or 'top'
  const [placement, setPlacement] = useState<"bottom" | "top">("bottom");
  const [dropdownMaxHeight, setDropdownMaxHeight] = useState<number | undefined>(undefined);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // close when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handler);
      return () => document.removeEventListener("mousedown", handler);
    }
  }, [isOpen]);

  // utility to update positioning (placement + maxHeight)
  const recalcPosition = () => {
    const trigger = triggerRef.current;
    const dropdown = dropdownRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const viewportH = window.innerHeight;

    // measure dropdown natural height if present, else assume fallback
    const naturalDropdownHeight = dropdown ? dropdown.scrollHeight : maxDropdownFallback;

    const spaceBelow = viewportH - rect.bottom;
    const spaceAbove = rect.top;

    // small padding
    const PAD = 12;

    // if enough below or below is greater than above -> bottom
    if (spaceBelow >= naturalDropdownHeight + PAD || spaceBelow >= spaceAbove) {
      setPlacement("bottom");
      const maxH = Math.max(Math.min(spaceBelow - PAD, naturalDropdownHeight), 80);
      setDropdownMaxHeight(maxH);
    } else {
      // place on top
      setPlacement("top");
      const maxH = Math.max(Math.min(spaceAbove - PAD, naturalDropdownHeight), 80);
      setDropdownMaxHeight(maxH);
    }
  };

  // when opening, recalc placement immediately (useLayoutEffect for sync measurement)
  useLayoutEffect(() => {
    if (isOpen) {
      recalcPosition();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, options.length]);

  // re-calc on scroll/resize while open. Use rAF throttling
  useEffect(() => {
    if (!isOpen) return;

    let rafId = 0;
    const onChange = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        recalcPosition();
        rafId = 0;
      });
    };

    window.addEventListener("scroll", onChange, true); // true to catch scroll on ancestors
    window.addEventListener("resize", onChange);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onChange, true);
      window.removeEventListener("resize", onChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const updateValue = (val: string | null) => {
    const optionObj = options.find((o) => o.value === val) || null;

    if (!isControlled) {
      setInternalValue(val || undefined);
    }

    if (returnObject) {
      (onChange as (v: Option | null) => void)?.(optionObj);
    } else {
      (onChange as (v: string | null) => void)?.(val || null);
    }
  };


  const toggleDropdown = () => {
    if (disabled) return;
    setIsOpen((p) => !p);
    setFocusedIndex(-1);
  };

  const handleSelect = (val: string) => {
    updateValue(val);
    setIsOpen(false);
  };

  // keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    // allow focusing and keyboard interaction
    switch (e.key) {
      case "Enter":
        e.preventDefault();
        if (!isOpen) setIsOpen(true);
        else if (focusedIndex >= 0) handleSelect(options[focusedIndex].value);
        break;
      case "Escape":
        setIsOpen(false);
        break;
      case "ArrowDown":
        e.preventDefault();
        if (!isOpen) setIsOpen(true);
        else
          setFocusedIndex((prev) =>
            prev < options.length - 1 ? prev + 1 : 0
          );
        break;
      case "ArrowUp":
        e.preventDefault();
        if (isOpen)
          setFocusedIndex((prev) =>
            prev > 0 ? prev - 1 : options.length - 1
          );
        break;
    }
  };

  const selectedOption = options.find((o) => o.value === selectedValue);

  // compute dropdown style depending on placement
  const dropdownStyle: React.CSSProperties = {
    maxHeight: dropdownMaxHeight ? `${dropdownMaxHeight}px` : undefined,
    overflowY: "auto",
  };

  const dropdownPositionClass =
    placement === "bottom"
      ? "left-0 top-full mt-1 origin-top"
      : "left-0 bottom-full mb-1 origin-bottom";

  const textClasses = {
    xs: "text-xs",
    sm: "text-sm",
    md: "text-sm",
  };

  const sizeClasses = {
    xs: `pl-2.5 pr-1.5 py-1 ${textClasses.xs}`,
    sm: `pl-3 pr-3 py-1.5 ${textClasses.sm}`,
    md: `px-3.5 py-2 ${textClasses.md}`,
  };


  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {label && (
        <label className="block font-medium mb-2">{
          label}
        </label>
      )}

      <div className="relative z-20 inline-block w-full">
        <div className="relative flex flex-col items-center">
          {/* Trigger */}
          <div
            ref={triggerRef}
            onClick={toggleDropdown}
            onKeyDown={handleKeyDown}
            tabIndex={disabled ? -1 : 0}
            role="button"
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            className={`flex items-center justify-between w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 cursor-pointer transition ${sizeClasses[size]} 
              ${disabled
                ? "opacity-50 cursor-not-allowed"
                : "cursor-pointer hover:border-brand-300"
              }`}
          >
            <span
              className={`${selectedOption
                ? "text-gray-800 dark:text-white/90"
                : "text-gray-400 dark:text-gray-500"
                }`}
            >
              {selectedOption?.label ?? placeholder}
            </span>

            <div className="inline-flex gap-1 text-gray-700 dark:text-gray-400">
              {clearable && (selectedValue || internalValue) && (
                <button
                  type="button"
                  className="z-50 p-1"
                  onClick={(e) => {
                    e.stopPropagation();
                    updateValue(null);
                    setIsOpen(false);
                  }}
                  aria-label="Clear selection"
                >
                  <XMarkIcon className="size-5" />
                </button>
              )}
              <div className="p-1">
                <ChevronDownIcon className={`transition-transform size-5 ${isOpen ? "rotate-180" : ""}`} />
              </div>
            </div>
          </div>

          {/* Dropdown */}
          {isOpen && (
            <div
              ref={dropdownRef}
              style={dropdownStyle}
              className={`absolute w-full rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900 ${dropdownPositionClass} z-50`}
              role="listbox"
              aria-label={label}
              onClick={(e) => e.stopPropagation()}
            >
              {options.map((option, index) => {
                const isSelected = option.value === selectedValue;
                const isFocused = index === focusedIndex;

                return (
                  <div
                    key={option.value}
                    onClick={() => handleSelect(option.value)}
                    className={`cursor-pointer border-b border-gray-200 p-2 dark:border-gray-800 
                      ${isFocused ? "bg-primary/5" : ""}
                      ${isSelected ? "bg-primary/10" : ""}
                      hover:bg-primary/5`}
                    role="option"
                    aria-selected={isSelected}
                  >
                    <div className={`text-gray-800 dark:text-white/90 ${textClasses[size]} mx-1`}>
                      {option.label}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Select;
