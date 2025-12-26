import { ReactNode } from "react";
import { SpinnerIcon } from "@/icons";
import { twMerge } from "tailwind-merge";

interface ButtonProps {
  children?: ReactNode;
  size?: "xs" | "sm" | "md";
  type?: any;
  variant?: "contained" | "outlined";
  color?: "primary" | "secondary" | "success" | "warning" | "error";
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  loading?: boolean;
}

const Button: React.FC<ButtonProps> = ({
  children,
  type = "button",
  size = "md",
  variant = "contained",
  color,
  startIcon,
  endIcon,
  onClick,
  className = "",
  disabled = false,
  loading = false,
}) => {
  const isDisabled = disabled || loading;

  const finalColor = color ?? (variant === "contained" ? "primary" : "secondary");

  // complete palette with dark mode support
  const palettes = {
    primary: {
      contained: {
        base: "bg-brand-500 text-white",
        hover: "hover:bg-brand-600",
        disabled: "disabled:bg-brand-300",
        dark: ""
      },
      outlined: {
        base: "bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-300",
        hover: "hover:bg-brand-100",
        disabled: "disabled:opacity-50",
        dark:
          "dark:bg-brand-900/30 dark:text-brand-300 dark:ring-brand-500 dark:hover:bg-brand-900/40",
      },
    },

    secondary: {
      contained: {
        base: "bg-gray-500 text-white",
        hover: "hover:bg-gray-600",
        disabled: "disabled:bg-gray-300",
        dark: ""
      },
      outlined: {
        base: "bg-gray-50 text-gray-700 ring-1 ring-inset ring-gray-300",
        hover: "hover:bg-gray-100",
        disabled: "disabled:opacity-50",
        dark:
          "dark:bg-gray-800 dark:text-gray-400 dark:ring-gray-700 dark:hover:bg-white/[0.03] dark:hover:text-gray-300",
      },
    },

    success: {
      contained: {
        base: "bg-success-500 text-white",
        hover: "hover:bg-success-600",
        disabled: "disabled:bg-success-300",
        dark: ""
      },
      outlined: {
        base:
          "bg-success-50 text-success-700 ring-1 ring-inset ring-success-300",
        hover: "hover:bg-success-100",
        disabled: "disabled:opacity-50",
        dark:
          "dark:bg-success-900/30 dark:text-success-300 dark:ring-success-500 dark:hover:bg-success-900/40",
      },
    },

    warning: {
      contained: {
        base: "bg-warning-500 text-white",
        hover: "hover:bg-warning-600",
        disabled: "disabled:bg-warning-300",
        dark: ""
      },
      outlined: {
        base:
          "bg-warning-50 text-warning-700 ring-1 ring-inset ring-warning-300",
        hover: "hover:bg-warning-100",
        disabled: "disabled:opacity-50",
        dark:
          "dark:bg-warning-900/30 dark:text-warning-300 dark:ring-warning-500 dark:hover:bg-warning-900/40",
      },
    },

    error: {
      contained: {
        base: "bg-error-500 text-white",
        hover: "hover:bg-error-600",
        disabled: "disabled:bg-error-300",
        dark: ""
      },
      outlined: {
        base: "bg-error-50 text-error-700 ring-1 ring-inset ring-error-300",
        hover: "hover:bg-error-100",
        disabled: "disabled:opacity-50",
        dark:
          "dark:bg-error-900/30 dark:text-error-300 dark:ring-error-500 dark:hover:bg-error-900/40",
      },
    },
  };

  const palette = palettes[finalColor][variant];

  const sizeClasses = {
    xs: "px-3 py-2 text-xs",
    sm: "px-4 py-3 text-sm",
    md: "px-5 py-3.5 text-sm",
  };

  const merged = twMerge(
    "inline-flex items-center justify-center gap-2 rounded-lg transition shadow-theme-xs",
    sizeClasses[size],
    palette.base,
    palette.hover,
    palette.disabled,
    palette.dark,
    isDisabled && "cursor-not-allowed opacity-50",
    className
  );

  return (
    <button type={type} className={merged} onClick={onClick} disabled={isDisabled}>
      {loading && <SpinnerIcon className="animate-spin" />}

      {!loading && startIcon && <span>{startIcon}</span>}
      {children}
      {!loading && endIcon && <span>{endIcon}</span>}
    </button>
  );
};

export default Button;
