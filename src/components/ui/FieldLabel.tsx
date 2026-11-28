// Form label with an optional icon, "i" tooltip and trailing content.
import React from 'react';
import { InfoTip } from './InfoTip';

interface FieldLabelProps {
  label: string;
  icon?: React.ReactNode;
  /** Explanation shown in the "i" bubble. Omit for self-explanatory fields. */
  info?: string;
  /** Text after the label on the right, such as a STAB badge. */
  trailing?: React.ReactNode;
  className?: string;
}

/** Field name with an optional icon and "i" explanation bubble. */
export const FieldLabel: React.FC<FieldLabelProps> = ({ label, icon, info, trailing, className = '' }) => (
  <div className={`flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 ${className}`}>
    {icon}
    <span>{label}</span>
    {info && <InfoTip text={info} label={label} />}
    {trailing && <span className="ml-auto">{trailing}</span>}
  </div>
);
