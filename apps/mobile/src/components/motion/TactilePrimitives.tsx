import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useMotionValue, useTransform } from 'motion/react';
import { Check, Plus, X } from 'lucide-react';
import {
  EASE_FADE,
  SPRING_DETENT,
  SPRING_SHEET,
  SPRING_SNAPPY,
  SPRING_SOFT,
  SPRING_SWITCH,
  SPRING_TACTILE,
} from '../../lib/springs';
import { dismissToast, useToasts, type ToastTone } from '../../lib/toast';

export function RollingNumber({
  value,
  className = '',
}: {
  value: number | string;
  className?: string;
}) {
  return (
    <span className={`inline-grid overflow-hidden align-baseline ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={String(value)}
          initial={{ y: '65%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-65%', opacity: 0 }}
          transition={SPRING_DETENT}
          className="col-start-1 row-start-1 tabular-nums"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function SpringProgressBar({
  percent,
  colorClass = 'bg-sky-500',
  className = 'h-1',
}: {
  percent: number;
  colorClass?: string;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className={`w-full rounded-[3px] bg-slate-800/90 overflow-hidden ${className}`}>
      <motion.div
        initial={false}
        animate={{ scaleX: clamped / 100 }}
        transition={SPRING_SOFT}
        style={{ transformOrigin: 'left center' }}
        className={`h-full w-full ${colorClass}`}
      />
    </div>
  );
}

export function IncrementButton({
  label,
  onClick,
  tone = 'sky',
  compact = false,
  className = '',
}: {
  label: string;
  onClick: () => void;
  tone?: 'sky' | 'indigo';
  compact?: boolean;
  className?: string;
}) {
  const [popId, setPopId] = useState(0);
  const [flashed, setFlashed] = useState(false);

  function handleClick() {
    setPopId((n) => n + 1);
    setFlashed(true);
    onClick();
    window.setTimeout(() => setFlashed(false), 500);
  }

  const idleStyles =
    tone === 'indigo'
      ? 'bg-indigo-500/15 border-indigo-500/35 text-indigo-300'
      : 'bg-sky-500/15 border-sky-500/35 text-sky-300';

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      whileTap={{ scale: 0.92 }}
      transition={SPRING_SNAPPY}
      className={`relative inline-flex items-center justify-center gap-1 rounded-lg border font-semibold cursor-pointer select-none overflow-visible transition-colors ${
        flashed
          ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
          : idleStyles
      } ${compact ? 'px-2 py-1 text-[11px]' : 'py-1.5 px-2.5 text-[11px]'} ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {flashed ? (
          <motion.span
            key="done"
            initial={{ scale: 0.6, opacity: 0, rotate: -18 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={SPRING_DETENT}
            className="inline-flex items-center gap-0.5"
          >
            <Check className="h-3 w-3" />
            {compact ? '' : 'Done'}
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={SPRING_SNAPPY}
            className="inline-flex items-center gap-0.5"
          >
            <Plus className="h-3 w-3" />
            {label}
          </motion.span>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {popId > 0 && flashed && (
          <motion.span
            key={popId}
            aria-hidden="true"
            initial={{ opacity: 0.95, y: 0, scale: 0.85 }}
            animate={{ opacity: 0, y: -20, scale: 1.05 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-1 text-[11px] font-mono font-semibold text-emerald-300"
          >
            +1
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

export function SpringSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  className = '',
  buttonClassName = 'px-2.5 py-1.5 text-xs',
}: {
  options: { key: T; label: ReactNode; activeClass?: string }[];
  value: T;
  onChange: (next: T) => void;
  layoutId: string;
  className?: string;
  buttonClassName?: string;
}) {
  return (
    <div
      className={`inline-flex items-center rounded-lg border border-slate-800 bg-slate-900/90 p-0.5 ${className}`}
    >
      {options.map((opt) => {
        const active = opt.key === value;
        return (
          <button
            key={opt.key}
            type="button"
            onClick={() => onChange(opt.key)}
            className={`relative rounded-[6px] font-medium cursor-pointer transition-colors whitespace-nowrap ${buttonClassName} ${
              active ? 'text-slate-950 font-semibold' : 'text-slate-400'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={SPRING_TACTILE}
                className={`absolute inset-0 rounded-[6px] shadow-xs ${
                  opt.activeClass ?? 'bg-sky-500'
                }`}
              />
            )}
            <span className="relative z-10 inline-flex items-center justify-center gap-1">
              {opt.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function TactileSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 cursor-pointer transition-colors ${
        checked
          ? 'bg-sky-500 border-sky-500'
          : 'bg-slate-800/90 border-slate-700'
      }`}
    >
      <motion.span
        layout
        transition={SPRING_SWITCH}
        className={`h-[18px] w-[18px] rounded-full shadow-sm ${
          checked ? 'ml-auto bg-slate-950' : 'bg-slate-200'
        }`}
      />
    </button>
  );
}

let activeSheetLocks = 0;
let prevMobileBodyOverflow = '';

function lockSheetScroll() {
  if (typeof document === 'undefined') return;
  if (activeSheetLocks === 0) {
    prevMobileBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  activeSheetLocks += 1;
}

function unlockSheetScroll() {
  if (typeof document === 'undefined') return;
  activeSheetLocks = Math.max(0, activeSheetLocks - 1);
  if (activeSheetLocks === 0) {
    document.body.style.overflow = prevMobileBodyOverflow;
  }
}

export function SpringSheet({
  open,
  onClose,
  children,
  align = 'bottom',
  className = 'max-w-lg',
  ariaLabel,
  swipeToClose = true,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  align?: 'bottom' | 'center' | 'top';
  className?: string;
  ariaLabel?: string;
  swipeToClose?: boolean;
}) {
  const dragY = useMotionValue(0);
  const backdropDragOpacity = useTransform(dragY, [0, 320], [1, 0.2]);
  const enableSwipe = swipeToClose && align !== 'top';

  useEffect(() => {
    if (!open) {
      dragY.set(0);
      return;
    }
    lockSheetScroll();
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      unlockSheetScroll();
    };
  }, [open, onClose, dragY]);

  const containerAlign =
    align === 'top'
      ? 'items-start pt-[max(env(safe-area-inset-top),0.75rem)] px-3 pb-4'
      : align === 'center'
        ? 'items-center p-4'
        : 'items-end';

  const initialY = align === 'top' ? -16 : align === 'center' ? 20 : 48;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={EASE_FADE}
          style={enableSwipe ? { opacity: backdropDragOpacity } : undefined}
          onClick={onClose}
          className={`fixed inset-0 z-50 flex justify-center bg-slate-950/75 backdrop-blur-xs overscroll-none ${containerAlign}`}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
            initial={{ opacity: 0, y: initialY, scale: align === 'bottom' ? 1 : 0.965 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: align === 'top' ? -12 : 140, scale: align === 'bottom' ? 1 : 0.97 }}
            transition={SPRING_SHEET}
            drag={enableSwipe ? 'y' : false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.72 }}
            dragSnapToOrigin
            onDragEnd={
              enableSwipe
                ? (_, info) => {
                    if (info.offset.y > 100 || info.velocity.y > 440) {
                      onClose();
                    }
                  }
                : undefined
            }
            style={enableSwipe ? { y: dragY } : undefined}
            onClick={(e) => e.stopPropagation()}
            className={`w-full ${className} ${enableSwipe ? 'touch-pan-x' : ''}`}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function StaggerGrid({
  children,
  className = '',
  stagger = 0.025,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
}) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: stagger } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 10, scale: 0.985 },
        visible: { opacity: 1, y: 0, scale: 1, transition: SPRING_TACTILE },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const TOAST_TONES: Record<ToastTone, string> = {
  default: 'border-slate-700/90 bg-slate-900/95 text-slate-100',
  success: 'border-emerald-500/40 bg-slate-900/95 text-emerald-200',
  warning: 'border-amber-500/40 bg-slate-900/95 text-amber-200',
  danger: 'border-rose-500/40 bg-slate-900/95 text-rose-200',
};

export function MobileToastHost() {
  const items = useToasts();
  return (
    <div
      aria-live="polite"
      className="fixed bottom-24 left-3 right-3 z-[60] flex flex-col items-center gap-2 pointer-events-none"
    >
      <AnimatePresence mode="popLayout">
        {items.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={SPRING_SHEET}
            className={`pointer-events-auto w-full max-w-sm flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 shadow-2xl backdrop-blur-md ${TOAST_TONES[t.tone]}`}
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate">{t.message}</div>
              {t.detail && (
                <div className="text-[11px] text-slate-400 truncate">{t.detail}</div>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss"
              className="rounded-md p-1 text-slate-400 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
