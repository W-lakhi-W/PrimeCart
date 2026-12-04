import { forwardRef } from "react";

const variantClasses = {
  primary: "inline-flex items-center justify-center gap-2 rounded-md bg-brand text-on-strong transition-colors hover:bg-brand-hover",
  secondary: "inline-flex items-center justify-center gap-2 rounded-md border border-strong text-content-secondary transition-colors hover:bg-surface-muted",
  danger: "inline-flex items-center justify-center gap-2 rounded-md bg-danger text-on-strong transition-colors hover:bg-danger-strong",
  ghost: "inline-flex items-center justify-center gap-2 rounded-md text-content-secondary transition-colors hover:bg-surface-muted hover:text-content-primary",
  custom: "",
};

const sizeClasses = {
  sm: "px-3 py-2 text-sm",
  md: "px-4 py-2.5 text-sm",
  lg: "px-5 py-3 text-base",
  icon: "h-10 w-10 p-2",
  none: "",
};

const Button = forwardRef(function Button(
  {
    children,
    className = "",
    disabled = false,
    size = "md",
    type = "button",
    variant = "primary",
    ...props
  },
  ref
) {
  const variantClass = variantClasses[variant] ?? variantClasses.primary;
  const sizeClass = sizeClasses[size] ?? sizeClasses.md;

  return (
    <button
      {...props}
      ref={ref}
      type={type}
      disabled={disabled}
      className={`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-60 ${variantClass} ${sizeClass} ${className}`}
    >
      {children}
    </button>
  );
});

export default Button;