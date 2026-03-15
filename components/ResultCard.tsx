import React from 'react';

interface ResultCardProps {
  title: string;
  value: string;
  subValue?: string;
  subLabel?: string;
  icon?: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'neutral';
  tooltipText?: string;
  roi?: number;
  cagr?: number;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  title,
  value,
  subValue,
  subLabel,
  icon,
  variant = 'neutral',
  tooltipText,
  roi,
  cagr
}) => {
  const styles = {
    primary: {
      wrapper: 'from-emerald-500/10 to-emerald-500/5 dark:from-emerald-500/20 dark:to-emerald-900/10 border-emerald-100 dark:border-emerald-500/20',
      text: 'text-emerald-700 dark:text-emerald-400',
      iconBg: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400',
      badge: 'bg-emerald-100/80 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
    },
    secondary: {
      wrapper: 'from-blue-500/10 to-blue-500/5 dark:from-blue-500/20 dark:to-blue-900/10 border-blue-100 dark:border-blue-500/20',
      text: 'text-blue-700 dark:text-blue-400',
      iconBg: 'bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400',
      badge: 'bg-blue-100/80 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
    },
    neutral: {
      wrapper: 'from-slate-50 to-white dark:from-dark-800 dark:to-dark-800/50 border-slate-200 dark:border-dark-700',
      text: 'text-slate-900 dark:text-white',
      iconBg: 'bg-slate-100 text-slate-600 dark:bg-dark-700 dark:text-slate-300',
      badge: 'bg-slate-100/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
    },
  };

  const currentStyle = styles[variant];

  return (
    <div className={`relative overflow-visible rounded-2xl p-5 border bg-gradient-to-br shadow-sm transition-all duration-300 hover:shadow-md ${currentStyle.wrapper} group`}>
      <div className="flex justify-between items-start">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">{title}</p>
            {tooltipText && (
               <div className="group/tooltip relative z-20">
                 <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-help transition-colors shrink-0">
                   <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM8.94 6.94a.75.75 0 11-1.061-1.061 3 3 0 112.871 5.026v.345a.75.75 0 01-1.5 0v-.5c0-.72.57-1.172 1.081-1.287A1.5 1.5 0 108.94 6.94zM10 15a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                 </svg>
                 <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-48 p-2.5 bg-slate-800 text-xs text-white rounded-lg shadow-xl opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all duration-200 pointer-events-none text-center leading-relaxed z-50">
                   {tooltipText}
                   <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-800 rotate-45"></div>
                 </div>
               </div>
            )}
          </div>
          <h3 className={`mt-1.5 text-2xl font-bold tracking-tight ${currentStyle.text}`}>
            {value}
          </h3>
        </div>
        {icon && (
          <div className={`p-2 rounded-xl ${currentStyle.iconBg} shrink-0 ml-2`}>
            {icon}
          </div>
        )}
      </div>

      {/* Sub value row */}
      {(subValue || subLabel) && (
        <div className="mt-2.5 flex items-center gap-2">
          {subValue && (
            <div className={`px-2 py-0.5 rounded text-xs font-bold ${
              variant === 'neutral'
              ? 'bg-slate-100 text-slate-700 dark:bg-dark-700 dark:text-slate-300'
              : variant === 'primary'
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                : 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300'
            }`}>
              {subValue}
            </div>
          )}
          {subLabel && <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">{subLabel}</span>}
        </div>
      )}

      {/* ROI & CAGR as a separate compact row */}
      {(roi !== undefined || cagr !== undefined) && (
        <div className="mt-2 flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-dark-700/50">
          {roi !== undefined && (
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${currentStyle.badge}`}>
              ROI %{roi.toFixed(1)}
            </span>
          )}
          {cagr !== undefined && (
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${currentStyle.badge}`}>
              CAGR %{cagr.toFixed(1)}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
