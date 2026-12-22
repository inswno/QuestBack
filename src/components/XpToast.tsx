import { Award, CheckCircle2, Flame, Info, X } from 'lucide-react';
import type { ToastNotice } from '../types/game';

interface XpToastProps {
  notices: ToastNotice[];
  onDismiss: (id: string) => void;
}

export function XpToast({ notices, onDismiss }: XpToastProps) {
  if (notices.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-xs w-full pointer-events-none">
      {notices.map((notice) => {
        const icon =
          notice.tone === 'badge' ? (
            <Award className="w-5 h-5 text-amber-300 shrink-0" />
          ) : notice.tone === 'xp' ? (
            <Flame className="w-5 h-5 text-amber-400 shrink-0" />
          ) : notice.tone === 'error' ? (
            <Info className="w-5 h-5 text-rose-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          );

        const borderClass =
          notice.tone === 'error'
            ? 'border-rose-500/40'
            : notice.tone === 'badge' || notice.tone === 'xp'
              ? 'border-amber-500/40'
              : 'border-emerald-500/40';

        return (
          <div
            key={notice.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl bg-[#182230]/95 backdrop-blur-md border ${borderClass} shadow-xl transition-transform`}
          >
            {icon}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#f4f7fa] leading-snug">{notice.title}</p>
              {notice.subtitle && (
                <p className="text-xs text-slate-300 mt-0.5 leading-snug">{notice.subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(notice.id)}
              aria-label="Tutup notifikasi"
              className="text-slate-400 hover:text-white transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
