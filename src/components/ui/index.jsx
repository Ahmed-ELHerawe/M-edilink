import React, { useState, useEffect, useRef } from 'react';
import { X, AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';

// ─── BUTTON ───────────────────────────────────────────────────────────────────
export const Button = ({ children, variant = 'primary', size = 'md', className = '', loading, icon, iconRight, ...props }) => {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95';
  const variants = {
    primary: 'bg-primary-600 hover:bg-primary-700 text-white focus:ring-primary-500 shadow-lg shadow-primary-500/25',
    secondary: 'bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 focus:ring-gray-300',
    danger: 'bg-red-500 hover:bg-red-600 text-white focus:ring-red-500 shadow-lg shadow-red-500/25',
    success: 'bg-accent-600 hover:bg-accent-700 text-white focus:ring-accent-500 shadow-lg shadow-accent-500/25',
    ghost: 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 focus:ring-gray-300',
    outline: 'border-2 border-primary-500 text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 focus:ring-primary-500',
  };
  const sizes = {
    xs: 'px-2.5 py-1.5 text-xs',
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
    xl: 'px-8 py-4 text-lg',
  };
  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {loading ? <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> : icon}
      {children}
      {iconRight}
    </button>
  );
};

// ─── CARD ─────────────────────────────────────────────────────────────────────
export const Card = ({ children, className = '', hover, glass, ...props }) => (
  <div
    className={`
      bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/50 shadow-sm
      ${hover ? 'hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer' : ''}
      ${glass ? 'backdrop-blur-sm bg-white/80 dark:bg-gray-800/80' : ''}
      ${className}
    `}
    {...props}
  >
    {children}
  </div>
);

// ─── STAT CARD ────────────────────────────────────────────────────────────────
export const StatCard = ({ title, value, subtitle, icon, color = 'blue', trend, className = '' }) => {
  const colors = {
    blue: 'from-blue-500 to-blue-600 shadow-blue-500/30',
    green: 'from-emerald-500 to-emerald-600 shadow-emerald-500/30',
    purple: 'from-purple-500 to-purple-600 shadow-purple-500/30',
    orange: 'from-orange-500 to-orange-600 shadow-orange-500/30',
    red: 'from-red-500 to-red-600 shadow-red-500/30',
    teal: 'from-teal-500 to-teal-600 shadow-teal-500/30',
    pink: 'from-pink-500 to-pink-600 shadow-pink-500/30',
    indigo: 'from-indigo-500 to-indigo-600 shadow-indigo-500/30',
  };
  return (
    <Card className={`p-5 animate-fade-in ${className}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide truncate">{title}</p>
          <p className="mt-1.5 text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
          {subtitle && <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>}
          {trend !== undefined && (
            <div className={`mt-2 flex items-center gap-1 text-xs font-medium ${trend >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
              <span>{trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%</span>
              <span className="text-gray-400 font-normal">مقارنة بالشهر الماضي</span>
            </div>
          )}
        </div>
        {icon && (
          <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${colors[color]} shadow-lg flex items-center justify-center text-white text-xl flex-shrink-0 ms-3`}>
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
};

// ─── INPUT ────────────────────────────────────────────────────────────────────
export const Input = ({ label, error, icon, iconRight, className = '', ...props }) => (
  <div className="space-y-1.5">
    {label && <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>}
    <div className="relative">
      {icon && <div className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400">{icon}</div>}
      <input
        className={`
          w-full rounded-xl border bg-white dark:bg-gray-800 text-gray-900 dark:text-white
          placeholder:text-gray-400 dark:placeholder:text-gray-500
          transition-all duration-200
          focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
          disabled:opacity-50 disabled:cursor-not-allowed
          ${error ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/10' : 'border-gray-200 dark:border-gray-700'}
          ${icon ? 'ps-10' : 'ps-4'} ${iconRight ? 'pe-10' : 'pe-4'} py-2.5 text-sm
          ${className}
        `}
        {...props}
      />
      {iconRight && <div className="absolute end-3 top-1/2 -translate-y-1/2 text-gray-400">{iconRight}</div>}
    </div>
    {error && <p className="text-xs text-red-500 flex items-center gap-1"><AlertCircle size={12} />{error}</p>}
  </div>
);

// ─── SELECT ───────────────────────────────────────────────────────────────────
export const Select = ({ label, error, className = '', children, ...props }) => (
  <div className="space-y-1.5">
    {label && <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>}
    <select
      className={`
        w-full rounded-xl border bg-white dark:bg-gray-800 text-gray-900 dark:text-white
        transition-all duration-200 cursor-pointer
        focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
        ${error ? 'border-red-300' : 'border-gray-200 dark:border-gray-700'}
        px-4 py-2.5 text-sm ${className}
      `}
      {...props}
    >
      {children}
    </select>
    {error && <p className="text-xs text-red-500">{error}</p>}
  </div>
);

// ─── TEXTAREA ────────────────────────────────────────────────────────────────
export const Textarea = ({ label, error, className = '', ...props }) => (
  <div className="space-y-1.5">
    {label && <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>}
    <textarea
      className={`
        w-full rounded-xl border bg-white dark:bg-gray-800 text-gray-900 dark:text-white
        placeholder:text-gray-400 transition-all duration-200 resize-none
        focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
        ${error ? 'border-red-300' : 'border-gray-200 dark:border-gray-700'}
        px-4 py-2.5 text-sm ${className}
      `}
      {...props}
    />
    {error && <p className="text-xs text-red-500">{error}</p>}
  </div>
);

// ─── BADGE ────────────────────────────────────────────────────────────────────
export const Badge = ({ children, variant = 'default', size = 'sm', dot, className = '' }) => {
  const variants = {
    default: 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300',
    primary: 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400',
    success: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400',
    warning: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
    danger: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
    info: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
    purple: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400',
  };
  const sizes = { xs: 'px-1.5 py-0.5 text-xs', sm: 'px-2.5 py-1 text-xs', md: 'px-3 py-1.5 text-sm' };
  return (
    <span className={`inline-flex items-center gap-1.5 font-medium rounded-full ${variants[variant]} ${sizes[size]} ${className}`}>
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
};

// ─── MODAL ────────────────────────────────────────────────────────────────────
export const Modal = ({ isOpen, onClose, title, children, size = 'md', footer }) => {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;
  const sizes = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl', full: 'max-w-6xl' };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full ${sizes[size]} max-h-[90vh] flex flex-col animate-slide-up`}>
        {title && (
          <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-700 flex-shrink-0">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
              <X size={18} />
            </button>
          </div>
        )}
        <div className="overflow-y-auto flex-1 p-5">{children}</div>
        {footer && <div className="p-5 border-t border-gray-100 dark:border-gray-700 flex-shrink-0">{footer}</div>}
      </div>
    </div>
  );
};

// ─── TOAST ────────────────────────────────────────────────────────────────────
let toastCallback = null;
export const showToast = (message, type = 'info') => {
  if (toastCallback) toastCallback(message, type);
};

export const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);
  useEffect(() => {
    toastCallback = (message, type) => {
      const id = Date.now();
      setToasts(prev => [...prev, { id, message, type }]);
      setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
    };
    return () => { toastCallback = null; };
  }, []);

  const icons = { success: <CheckCircle size={18} />, error: <AlertCircle size={18} />, warning: <AlertTriangle size={18} />, info: <Info size={18} /> };
  const styles = {
    success: 'bg-emerald-500 text-white',
    error: 'bg-red-500 text-white',
    warning: 'bg-amber-500 text-white',
    info: 'bg-primary-500 text-white',
  };
  return (
    <div className="fixed top-4 end-4 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => (
        <div key={t.id} className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl text-sm font-medium min-w-64 max-w-sm pointer-events-auto animate-slide-in-right ${styles[t.type]}`}>
          {icons[t.type]}
          <span className="flex-1">{t.message}</span>
        </div>
      ))}
    </div>
  );
};

// ─── AVATAR ───────────────────────────────────────────────────────────────────
export const Avatar = ({ src, name, size = 'md', className = '' }) => {
  const sizes = { xs: 'w-6 h-6 text-xs', sm: 'w-8 h-8 text-sm', md: 'w-10 h-10 text-sm', lg: 'w-12 h-12 text-base', xl: 'w-16 h-16 text-lg', '2xl': 'w-20 h-20 text-xl' };
  return src
    ? <img src={src} alt={name} className={`${sizes[size]} rounded-full object-cover ring-2 ring-white dark:ring-gray-700 ${className}`} />
    : <div className={`${sizes[size]} rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold ring-2 ring-white dark:ring-gray-700 ${className}`}>
        {name?.charAt(0)?.toUpperCase()}
      </div>;
};

// ─── EMPTY STATE ─────────────────────────────────────────────────────────────
export const EmptyState = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center px-4 animate-fade-in">
    <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-3xl mb-4">{icon}</div>
    <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">{title}</h3>
    {description && <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mb-6">{description}</p>}
    {action}
  </div>
);

// ─── LOADING SPINNER ─────────────────────────────────────────────────────────
export const Spinner = ({ size = 'md', className = '' }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return <div className={`${sizes[size]} border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin ${className}`} style={{ borderWidth: '3px' }} />;
};

// ─── DIVIDER ─────────────────────────────────────────────────────────────────
export const Divider = ({ label, className = '' }) => (
  <div className={`relative flex items-center ${className}`}>
    <div className="flex-grow border-t border-gray-200 dark:border-gray-700" />
    {label && <span className="px-3 text-xs text-gray-500 dark:text-gray-400">{label}</span>}
    {label && <div className="flex-grow border-t border-gray-200 dark:border-gray-700" />}
  </div>
);

// ─── SEARCH INPUT ────────────────────────────────────────────────────────────
export const SearchInput = ({ placeholder, value, onChange, className = '' }) => {
  return (
    <div className={`relative ${className}`}>
      <svg className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full ps-9 pe-4 py-2.5 text-sm border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
      />
    </div>
  );
};

// ─── TABLE ────────────────────────────────────────────────────────────────────
export const Table = ({ columns, data, onRowClick, emptyState }) => (
  <div className="overflow-x-auto rounded-xl border border-gray-100 dark:border-gray-700">
    <table className="w-full text-sm">
      <thead className="bg-gray-50 dark:bg-gray-700/50">
        <tr>
          {columns.map((col, i) => (
            <th key={i} className="px-4 py-3 text-start text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide whitespace-nowrap">
              {col.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
        {data.length === 0
          ? <tr><td colSpan={columns.length} className="text-center py-12 text-gray-400">{emptyState || 'لا توجد بيانات'}</td></tr>
          : data.map((row, ri) => (
            <tr
              key={ri}
              onClick={() => onRowClick?.(row)}
              className={`bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${onRowClick ? 'cursor-pointer' : ''}`}
            >
              {columns.map((col, ci) => (
                <td key={ci} className="px-4 py-3 text-gray-700 dark:text-gray-300 whitespace-nowrap">
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))
        }
      </tbody>
    </table>
  </div>
);

// ─── PROGRESS BAR ────────────────────────────────────────────────────────────
export const ProgressBar = ({ value, max = 100, color = 'primary', label, showValue, className = '' }) => {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const colors = {
    primary: 'bg-primary-500',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-red-500',
    purple: 'bg-purple-500',
  };
  return (
    <div className={className}>
      {(label || showValue) && (
        <div className="flex justify-between mb-1.5">
          {label && <span className="text-xs text-gray-600 dark:text-gray-400">{label}</span>}
          {showValue && <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{value}/{max}</span>}
        </div>
      )}
      <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-500 ${colors[color]}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

// ─── TABS ─────────────────────────────────────────────────────────────────────
export const Tabs = ({ tabs, activeTab, onChange, className = '' }) => (
  <div className={`flex gap-1 bg-gray-100 dark:bg-gray-700/50 p-1 rounded-xl ${className}`}>
    {tabs.map(tab => (
      <button
        key={tab.id}
        onClick={() => onChange(tab.id)}
        className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
          activeTab === tab.id
            ? 'bg-white dark:bg-gray-800 text-primary-600 dark:text-primary-400 shadow-sm'
            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
        }`}
      >
        {tab.icon}
        <span className="hidden sm:inline">{tab.label}</span>
      </button>
    ))}
  </div>
);

// ─── ALERT ────────────────────────────────────────────────────────────────────
export const Alert = ({ type = 'info', title, message, onClose }) => {
  const styles = {
    info: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-700 text-blue-800 dark:text-blue-300',
    success: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300',
    warning: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700 text-amber-800 dark:text-amber-300',
    danger: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700 text-red-800 dark:text-red-300',
  };
  const icons = { info: <Info size={18} />, success: <CheckCircle size={18} />, warning: <AlertTriangle size={18} />, danger: <AlertCircle size={18} /> };
  return (
    <div className={`flex items-start gap-3 p-4 rounded-xl border ${styles[type]} animate-fade-in`}>
      <div className="flex-shrink-0 mt-0.5">{icons[type]}</div>
      <div className="flex-1">
        {title && <p className="font-semibold mb-0.5">{title}</p>}
        <p className="text-sm">{message}</p>
      </div>
      {onClose && <button onClick={onClose} className="flex-shrink-0 hover:opacity-70 transition-opacity"><X size={16} /></button>}
    </div>
  );
};
