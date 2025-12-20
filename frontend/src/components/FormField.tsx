import { useFormContext, type RegisterOptions } from 'react-hook-form';
import { cn } from '../lib/utils';

interface FormFieldProps {
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
  rules?: RegisterOptions;
  className?: string;
  options?: { label: string; value: string | number }[];
}

export function FormField({ name, label, type = 'text', placeholder, rules, className, options }: FormFieldProps) {
  const { register, formState: { errors } } = useFormContext();
  const error = errors[name]?.message as string | undefined;

  return (
    <div className={cn("mb-4", className)}>
      <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      {type === 'select' ? (
        <select
            id={name}
            {...register(name, rules)}
            className={cn(
                "mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border",
                error ? "border-red-500" : ""
            )}
        >
            <option value="">Select...</option>
            {options?.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
        </select>
      ) : (
        <input
            id={name}
            type={type}
            placeholder={placeholder}
            {...register(name, rules)}
            className={cn(
                "mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border",
                error ? "border-red-500" : ""
            )}
        />
      )}

      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
