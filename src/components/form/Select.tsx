import { ChevronDownIcon, XMarkIcon } from "@/icons";
import { useState, useRef, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";

interface Option {
  value: string;
  label: string;
}

interface SelectProps {
  label?: string;
  options: Option[];
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  disabled?: boolean;
  clearable?: boolean;
  className?: string;
  onChange?: (value: string | null) => void;
  isOptionEqual?: (option: Option, value: string) => boolean;
  getOptionLabel?: (option: Option) => string;
  searchable?: boolean;
  loading?: boolean;
  onSearchChange?: (query: string) => void;
  filterOptions?: (options: Option[], query: string) => Option[]
}

const Select: React.FC<SelectProps> = ({
  label,
  options,
  value,
  defaultValue,
  onChange,
  placeholder,
  disabled = false,
  clearable = false,
  className = "",
  isOptionEqual = (option, val) => option.value === val,
  getOptionLabel = (option) => option.label,
  searchable = false,
  loading = false,
  onSearchChange,
  filterOptions,
}) => {
  const defaultPlaceholder = searchable ? "Select or search an option" : "Select an option";
  const finalPlaceholder = placeholder || defaultPlaceholder;

  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const selectedValue = isControlled ? value : internalValue;

  const [searchQuery, setSearchQuery] = useState("");

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const [menuStyles, setMenuStyles] = useState<{ top: number; left: number; width: number } | null>(null);

  // compute & set dropdown position based on trigger rect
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
      updatePosition(); // compute position immediately so menuStyles is set when portal renders
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  // Close dropdown when clicking outside (works with portal)
  useEffect(() => {
    if (!isOpen) return;

    const handleMousedown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (
        containerRef.current?.contains(target as Node) ||
        dropdownRef.current?.contains(target as Node)
      ) {
        return;
      }
      setIsOpen(false);
    };

    document.addEventListener("mousedown", handleMousedown);
    return () => document.removeEventListener("mousedown", handleMousedown);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    updatePosition();
    const onResize = () => updatePosition();
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onResize, true);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onResize, true);
    };
  }, [isOpen]);

  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isSelectingRef = useRef(false);

  useEffect(() => {
    if (!onSearchChange) return;

    if (isSelectingRef.current) {
      isSelectingRef.current = false;
      return;
    }

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      onSearchChange(searchQuery);
    }, 700);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery]);

  const handleSelect = (val: string) => {
    setInternalValue(val);
    isSelectingRef.current = true;
    onChange?.(val);
    setIsOpen(false);
    setSearchQuery("");
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setInternalValue(undefined);
    onChange?.(null);
    setIsOpen(false);
    setSearchQuery("");
    onSearchChange?.("");
  };

  const defaultFilter = (opts: Option[], query: string) =>
    opts.filter(opt =>
      getOptionLabel(opt).toLowerCase().includes(query.toLowerCase())
    );


  const filteredOptions = useMemo(() => {
    if (selectedValue && searchable && !searchQuery && onSearchChange) {
      const selected = options.find(o => isOptionEqual(o, selectedValue));
      return selected ? [selected] : options;
    }

    if (!searchable || !searchQuery) return options;

    if (onSearchChange) {
      return options;
    }

    return (filterOptions || defaultFilter)(options, searchQuery);
  }, [options, searchQuery, searchable, filterOptions]);

  const selectedOption = options.find((o) => isOptionEqual(o, selectedValue ?? ""));

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {label && (
        <label className="block font-medium mb-2 text-sm">{label}</label>
      )}

      {/* Trigger */}
      <div
        ref={triggerRef}
        onClick={toggleDropdown}
        className={`
          flex items-center justify-between w-full rounded-lg border 
          border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 min-h-11
          px-3 py-2 text-sm transition
          ${disabled
            ? "opacity-50 cursor-not-allowed"
            : "cursor-pointer hover:border-brand-300"
          }
        `}
      >
        <div className="flex-1">
          {selectedOption ? (
            <span className="text-gray-800 dark:text-white/90">
              {getOptionLabel(selectedOption)}
            </span>
          ) : searchable ? (
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (!isOpen) {
                  updatePosition();
                  setIsOpen(true);
                }
              }}
              placeholder={finalPlaceholder}
              className="w-full outline-none bg-transparent text-sm text-gray-800 dark:text-white/90 placeholder:text-gray-400 dark:placeholder:text-white/30"
              disabled={disabled}
            />
          ) : (
            <span className="text-gray-400 dark:text-white/30">
              {finalPlaceholder}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 text-gray-700 dark:text-gray-400">
          {clearable && selectedOption && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 hover:text-gray-900 dark:hover:text-white"
              aria-label="Clear selection"
            >
              <XMarkIcon className="size-4.5" />
            </button>
          )}
          <ChevronDownIcon
            className={`size-5 transition-transform ${isOpen ? "rotate-180" : ""}`}
          />
        </div>
      </div>

      {/* Dropdown (portal) */}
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
            className="mt-1 max-h-60 overflow-auto rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-lg"
          >
            {loading ? (
              /* Loading State */
              <div className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400">
                Loading...
              </div>
            ) : filteredOptions.length === 0 ? (
              /* No Data Found */
              <div className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400">
                No data found
              </div>
            ) : (
              /* Options */
              filteredOptions.map((option) => {
                const isSelected = isOptionEqual(option, selectedValue ?? "");
                return (
                  <div
                    key={option.value}
                    onClick={() => handleSelect(option.value)}
                    className={`
                  cursor-pointer px-3 py-2 text-sm transition
                  ${isSelected
                        ? "bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400"
                        : "text-gray-800 dark:text-white/90 hover:bg-gray-50 dark:hover:bg-gray-800"
                      }
                `}
                  >
                    {getOptionLabel(option)}
                  </div>
                );
              })
            )}
          </div>,
          document.body
        )
        : null}
    </div>
  );
};

export default Select;