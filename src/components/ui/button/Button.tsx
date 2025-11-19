import { ReactNode } from "react";
import { SpinnerIcon } from "@/icons";

interface ButtonProps {
  children?: ReactNode;
  size?: "xs" | "sm" | "md";
  type?: any;
  variant?: "primary" | "outline";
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
  variant = "primary",
  startIcon,
  endIcon,
  onClick,
  className = "",
  disabled = false,
  loading = false,
}) => {
  const isDisabled = disabled || loading;

  // Size Classes
  const sizeClasses = {
    xs: "px-3 py-2 text-xs",
    sm: "px-4 py-3 text-sm",
    md: "px-5 py-3.5 text-sm",
  };

  // Variant Classes
  const variantClasses = {
    primary:
      "bg-brand-500 text-white shadow-theme-xs hover:bg-brand-600 disabled:bg-brand-300",
    outline:
      "bg-white text-gray-700 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-400 dark:ring-gray-700 dark:hover:bg-white/[0.03] dark:hover:text-gray-300",
  };

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-lg transition ${className} 
        ${sizeClasses[size]} 
        ${variantClasses[variant]} 
        ${isDisabled ? "cursor-not-allowed opacity-50" : ""}
      `}
      onClick={onClick}
      disabled={isDisabled}
    >
      {loading && (
        <span className="flex items-center">
          <SpinnerIcon className="animate-spin" />
        </span>
      )}

      {!loading && startIcon && (
        <span className="flex items-center">{startIcon}</span>
      )}

      {children}

      {!loading && endIcon && (
        <span className="flex items-center">{endIcon}</span>
      )}
    </button>
  );
};

export default Button;
