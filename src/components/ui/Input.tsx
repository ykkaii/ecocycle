import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input = ({ label, className = '', ...props }: InputProps) => {
  return (
    <div className="eco-form-field min-w-0">
      {label && (
        <label className="eco-form-label">
          {label}
        </label>
      )}
      <input
        className={`eco-form-control ${className}`}
        {...props}
      />
    </div>
  );
};
