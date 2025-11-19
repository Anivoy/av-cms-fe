import React, { forwardRef } from "react";

interface TextareaProps {
  id?: string;
  name?: string; // Required for RHF
  placeholder?: string;
  rows?: number;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLTextAreaElement>) => void;
  className?: string;
  disabled?: boolean;
  error?: boolean;
  hint?: string;
}

const TextArea = forwardRef<HTMLTextAreaElement, TextareaProps>(({
  id,
  name,
  placeholder = "Enter your message",
  rows = 3,
  value,
  onChange,
  onBlur,
  className = "",
  disabled = false,
  error = false,
  hint = "",
}, ref) => {
  let textareaClasses = `
      w-full rounded-lg border appearance-none 
      px-4 py-2.5 text-sm shadow-theme-xs 
      placeholder:text-gray-400 
      focus:outline-hidden focus:ring-3  
      dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30
      ${className}
    `;

  if (disabled) {
    textareaClasses += ` bg-gray-100 opacity-50 text-gray-500 border-gray-300 cursor-not-allowed dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700`;
  } else if (error) {
    textareaClasses += ` bg-transparent border-gray-300 focus:border-error-300 focus:ring-3 focus:ring-error-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:focus:border-error-800`;
  } else {
    textareaClasses += ` bg-transparent text-gray-900 dark:text-gray-300 border-gray-300 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:focus:border-brand-800`;
  }

  return (
    <div className="relative">
      <textarea
        id={id}
        name={name}
        placeholder={placeholder}
        rows={rows}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        disabled={disabled}
        ref={ref}
        className={textareaClasses}
      />
      {hint && (
        <p
          className={`mt-1.5 text-xs ${error
            ? "text-error-500"
            : "text-gray-500"
            }`}
        >
          {hint}
        </p>
      )}
    </div>
  );
});

TextArea.displayName = "TextArea";

export default TextArea;
