import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { Input } from "@/components/ui/input";

interface AuthFormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: ReactNode;
}

export const AuthFormField = forwardRef<HTMLInputElement, AuthFormFieldProps>(
  function AuthFormField({ label, error, icon, id, ...inputProps }, ref) {
    const inputId = id ?? inputProps.name;
    const errorId = `${inputId}-error`;

    return (
      <div className="space-y-2">
        <label htmlFor={inputId} className="text-sm font-bold">
          {label}
        </label>
        <div className="relative">
          {icon && (
            <span className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-muted-foreground">
              {icon}
            </span>
          )}
          <Input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className={icon ? "ps-11" : undefined}
            {...inputProps}
          />
        </div>
        {error && (
          <p id={errorId} className="text-xs font-semibold text-destructive">
            {error}
          </p>
        )}
      </div>
    );
  }
);
