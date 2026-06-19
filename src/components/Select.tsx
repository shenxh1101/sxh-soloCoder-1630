import { cn } from '@/lib/utils';
import { forwardRef, type SelectHTMLAttributes, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

type SelectSize = 'sm' | 'md' | 'lg';

interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  size?: SelectSize;
  leftIcon?: ReactNode;
  error?: string;
  label?: string;
  options: SelectOption[];
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className,
      size = 'md',
      leftIcon,
      error,
      label,
      id,
      options,
      children,
      ...props
    },
    ref
  ) => {
    const sizes: Record<SelectSize, string> = {
      sm: 'py-1.5 text-sm pr-8',
      md: 'py-2 text-sm pr-8',
      lg: 'py-3 text-base pr-10',
    };

    const inputId = id || props.name;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none z-10">
              {leftIcon}
            </div>
          )}
          <select
            ref={ref}
            id={inputId}
            className={cn(
              'w-full appearance-none bg-white rounded-lg border transition-colors duration-200',
              'focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500',
              sizes[size],
              leftIcon ? 'pl-10' : 'pl-3',
              error
                ? 'border-red-300 focus:border-red-500 focus:ring-red-500/50'
                : 'border-gray-300',
              className
            )}
            {...props}
          >
            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </option>
            ))}
            {children}
          </select>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
            <ChevronDown className="w-4 h-4" />
          </div>
        </div>
        {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
      </div>
    );
  }
);

Select.displayName = 'Select';

export default Select;
