import type { ReactNode } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import './Notice.css';

type NoticeProps = {
  tone?: 'error' | 'success';
  children: ReactNode;
};

/** A soft pill message with an icon. Errors are announced right away to screen readers. */
export default function Notice({ tone = 'error', children }: NoticeProps) {
  const Icon = tone === 'error' ? AlertCircle : CheckCircle2;

  return (
    <p className={`notice notice--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon size={18} aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
