import React, { useState } from 'react';
import { Loader2, CloudUpload } from 'lucide-react';
import toast from 'react-hot-toast';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  onClick,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500 shadow-sm',
    secondary: 'bg-white border border-border text-ink hover:bg-page focus:ring-primary-500 shadow-sm',
    danger: 'bg-status-danger text-white hover:bg-red-600 focus:ring-red-500 shadow-sm',
    ghost: 'text-muted hover:bg-primary-50 hover:text-primary-700',
    outline: 'border border-primary-600 text-primary-600 hover:bg-primary-50 focus:ring-primary-500'
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-base'
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
      {children}
    </button>
  );
};

export const Input = React.forwardRef(({
  label,
  error,
  type = 'text',
  className = '',
  ...props
}, ref) => {
  return (
    <div className="w-full">
      {label && <label className="block text-sm font-medium text-ink mb-1">{label}</label>}
      <input
        ref={ref}
        type={type}
        className={`w-full px-3.5 py-2 rounded-lg border text-sm text-ink bg-white border-border focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-all duration-200 ${
          error ? 'border-status-danger focus:border-status-danger focus:ring-status-danger' : ''
        } ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-status-danger font-medium">{error}</p>}
    </div>
  );
});

export const Select = React.forwardRef(({
  label,
  options = [],
  error,
  className = '',
  children,
  ...props
}, ref) => {
  return (
    <div className="w-full">
      {label && <label className="block text-sm font-medium text-ink mb-1">{label}</label>}
      <select
        ref={ref}
        className={`w-full px-3.5 py-2 rounded-lg border text-sm text-ink bg-white border-border focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-all duration-200 ${
          error ? 'border-status-danger' : ''
        } ${className}`}
        {...props}
      >
        {children || options.map((opt) => (
          <option key={opt.value || opt} value={opt.value || opt}>
            {opt.label || opt}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-xs text-status-danger font-medium">{error}</p>}
    </div>
  );
});

export const Textarea = React.forwardRef(({
  label,
  error,
  className = '',
  rows = 3,
  ...props
}, ref) => {
  return (
    <div className="w-full">
      {label && <label className="block text-sm font-medium text-ink mb-1">{label}</label>}
      <textarea
        ref={ref}
        rows={rows}
        className={`w-full px-3.5 py-2 rounded-lg border text-sm text-ink bg-white border-border focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-all duration-200 ${
          error ? 'border-status-danger' : ''
        } ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-status-danger font-medium">{error}</p>}
    </div>
  );
});

export const FileUpload = ({ label, accept = 'image/*', maxSizeMB = 5, onChange, className = '' }) => {
  const [fileName, setFileName] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Normalize accept: "image/*" should match any image/*, "application/pdf" matches exactly
    const acceptTypes = accept.split(',').map(a => a.trim());
    const isValidType = acceptTypes.some(a => {
      if (a === '*/*') return true;
      if (a.endsWith('/*')) {
        const prefix = a.slice(0, -1);
        return file.type.startsWith(prefix);
      }
      return file.type === a;
    });
    if (!isValidType) {
      toast.error(`Please upload a valid ${accept} file`);
      return;
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      toast.error(`File size must be under ${maxSizeMB}MB`);
      return;
    }
    setFileName(file.name);
    onChange(e);
  };

  return (
    <div className={`w-full ${className}`}>
      <label className="block text-sm font-medium text-ink mb-2">{label}</label>
      <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-primary-500 hover:bg-primary-50 transition-all cursor-pointer relative overflow-hidden">
        <input
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
        <div className="relative z-20 flex flex-col items-center gap-2">
          <CloudUpload className="w-8 h-8 text-muted" />
          <p className="text-sm text-muted">Click to upload or drag and drop</p>
          {fileName && (
            <p className="text-xs font-medium text-primary-600">{fileName}</p>
          )}
        </div>
        <p className="text-[10px] text-gray-400 mt-3">
          Max {maxSizeMB}MB • {accept === 'image/*' ? 'PNG/JPG' : 'PDF/PNG/JPG'}
        </p>
      </div>
    </div>
  );
};
