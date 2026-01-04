import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface FormFieldProps {
  label: string;
  id: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: 'text' | 'date' | 'number' | 'tel';
  placeholder?: string;
  required?: boolean;
  uppercase?: boolean;
  disabled?: boolean;
  maxLength?: number;
}

export function FormField({
  label,
  id,
  value,
  onChange,
  error,
  type = 'text',
  placeholder,
  required = false,
  uppercase = false,
  disabled = false,
  maxLength,
}: FormFieldProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let newValue = e.target.value;
    if (uppercase) {
      newValue = newValue.toUpperCase();
    }
    onChange(newValue);
  };

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="field-label">
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </Label>
      <Input
        id={id}
        type={type}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        disabled={disabled}
        error={!!error}
        maxLength={maxLength}
        className={cn(uppercase && 'uppercase')}
      />
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
