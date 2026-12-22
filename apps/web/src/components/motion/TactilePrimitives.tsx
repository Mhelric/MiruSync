import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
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

/* -------------------------------------------------------------------------- */
/* Page & Section Choreography                                                 */
/* -------------------------------------------------------------------------- */

export function PageReveal({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={SPRING_SOFT}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGrid({
  children,
  className = '',
  stagger = 0.032,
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
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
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
        hidden: { opacity: 0, y: 12, scale: 0.985 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: SPRING_TACTILE,
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Tactile Poster Card (subtle physical tilt + sheen on pointer devices)      */
/* -------------------------------------------------------------------------- */

export function TactilePosterCard({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const rawX = useMotionValue(0.5);
  const rawY = useMotionValue(0.5);

  const smoothX = useSpring(rawX, { stiffness: 320, damping: 28, mass: 0.5 });
  const smoothY = useSpring(rawY, { stiffness: 320, damping: 28, mass: 0.5 });

  const rotateX = useTransform(smoothY, [0, 1], [2.4, -2.4]);
  const rotateY = useTransform(smoothX, [0, 1], [-2.4, 2.4]);

  const sheenX = useTransform(smoothX, [0, 1], ['0%', '100%']);
  const sheenY = useTransform(smoothY, [0, 1], ['0%', '100%']);
  const sheenBg = useMotionTemplate`radial-gradient(240px circle at ${sheenX} ${sheenY}, oklch(1 0 0 / 0.085), transparent 62%)`;

  const [hovered, setHovered] = useState(false);

  function handleMove(e: ReactMouseEvent<HTMLDivElement>) {
    if (!ref.current) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    rawX.set((e.clientX - rect.left) / rect.width);
    rawY.set((e.clientY - rect.top) / rect.height);
  }

  function handleLeave() {
    setHovered(false);
    rawX.set(0.5);
    rawY.set(0.5);
  }

  return (
    <motion.div
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.988 }}
      transition={SPRING_TACTILE}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 900,
      }}
      className={`relative tactile-card ${className}`}
    >
      {children}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] z-20"
        style={{ background: sheenBg }}
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={EASE_FADE}
      />
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Rolling Number (smooth mechanical counter transition)                       */
/* -------------------------------------------------------------------------- */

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

/* -------------------------------------------------------------------------- */
/* Spring Progress Bar (GPU-composited scaleX + subtle pulse on update)       */
/* -------------------------------------------------------------------------- */

export function SpringProgressBar({
  percent,
  colorClass = 'bg-sky-500',
  className = 'h-1.5',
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

/* -------------------------------------------------------------------------- */
/* Tactile Increment Button (+1 Ep / Ch with micro-pop check & float)         */
/* -------------------------------------------------------------------------- */

export function IncrementButton({
  label,
  onClick,
  compact = false,
  className = '',
}: {
  label: string;
  onClick: () => void;
  compact?: boolean;
  className?: string;
}) {
  const [popId, setPopId] = useState(0);
  const [flashed, setFlashed] = useState(false);

  function handleClick() {
    setPopId((n) => n + 1);
    setFlashed(true);
    onClick();
    window.setTimeout(() => setFlashed(false), 520);
  }

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      whileTap={{ scale: 0.92 }}
      whileHover={{ y: -1 }}
      transition={SPRING_SNAPPY}
      className={`relative inline-flex items-center justify-center gap-1 rounded-lg border font-semibold cursor-pointer select-none overflow-visible transition-colors ${
        flashed
          ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
          : 'bg-sky-500/15 hover:bg-sky-500/25 border-sky-500/35 text-sky-300'
      } ${compact ? 'px-2 py-1 text-[11px]' : 'py-1.5 px-2.5 text-xs'} ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {flashed ? (
          <motion.span
            key="done"
            initial={{ scale: 0.6, opacity: 0, rotate: -18 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={SPRING_DETENT}
            className="inline-flex items-center gap-1"
          >
            <Check className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
            {compact ? '' : 'Logged'}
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
            <Plus className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
            {label}
          </motion.span>
        )}
      </AnimatePresence>

      {/* Brief upward micro-tick */}
      <AnimatePresence>
        {popId > 0 && flashed && (
          <motion.span
            key={popId}
            aria-hidden="true"
            initial={{ opacity: 0.95, y: 0, scale: 0.85 }}
            animate={{ opacity: 0, y: -22, scale: 1.05 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-1 text-[11px] font-mono font-semibold text-emerald-300"
          >
            +1
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

/* -------------------------------------------------------------------------- */
/* Spring Segmented Control (shared-element layoutId pill)                     */
/* -------------------------------------------------------------------------- */

export interface SegmentedOption<T extends string> {
  key: T;
  label: ReactNode;
  activeClass?: string;
}

export function SpringSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  className = '',
  buttonClassName = 'px-3 py-1.5 text-xs',
}: {
  options: SegmentedOption<T>[];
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
              active ? 'text-slate-950 font-semibold' : 'text-slate-400 hover:text-slate-100'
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
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {opt.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Spring Underline Tabs (shared-element indicator bar)                        */
/* -------------------------------------------------------------------------- */

export function SpringTabs<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  className = '',
}: {
  options: { key: T; label: ReactNode }[];
  value: T;
  onChange: (next: T) => void;
  layoutId: string;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-nowrap overflow-x-auto sm:flex-wrap gap-1 border-b border-slate-800/80 ${className}`}
    >
      {options.map((opt) => {
        const active = opt.key === value;
        return (
          <motion.button
            key={opt.key}
            type="button"
            whileTap={{ scale: 0.97 }}
            transition={SPRING_SNAPPY}
            onClick={() => onChange(opt.key)}
            className={`relative shrink-0 px-3 py-2 text-xs sm:text-[13px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
              active ? 'text-slate-50 font-semibold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="relative z-10">{opt.label}</span>
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={SPRING_TACTILE}
                className="absolute left-1.5 right-1.5 bottom-0 h-[2px] rounded-t-full bg-sky-500"
              />
            )}
          </motion.button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Tactile Switch (spring-sliding hardware toggle)                             */
/* -------------------------------------------------------------------------- */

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
          : 'bg-slate-800/90 border-slate-700 hover:border-slate-600'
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

/* -------------------------------------------------------------------------- */
/* Reference-counted background scroll lock for open modals/sheets             */
/* -------------------------------------------------------------------------- */

let activeScrollLocks = 0;
let prevBodyOverflow = '';
let prevHtmlOverflow = '';

function lockBackgroundScroll() {
  if (typeof document === 'undefined') return;
  if (activeScrollLocks === 0) {
    prevBodyOverflow = document.body.style.overflow;
    prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
  }
  activeScrollLocks += 1;
}

function unlockBackgroundScroll() {
  if (typeof document === 'undefined') return;
  activeScrollLocks = Math.max(0, activeScrollLocks - 1);
  if (activeScrollLocks === 0) {
    document.body.style.overflow = prevBodyOverflow;
    document.documentElement.style.overflow = prevHtmlOverflow;
  }
}

/* -------------------------------------------------------------------------- */
/* Spring Modal / Sheet with AnimatePresence, scroll lock & swipe-to-close    */
/* -------------------------------------------------------------------------- */

export function SpringModal({
  open,
  onClose,
  children,
  align = 'center',
  className = 'max-w-lg',
  ariaLabel,
  swipeToClose = true,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  align?: 'center' | 'top' | 'bottom-mobile';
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
    lockBackgroundScroll();
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      unlockBackgroundScroll();
    };
  }, [open, onClose, dragY]);

  const containerAlign =
    align === 'top'
      ? 'items-start pt-14 sm:pt-20'
      : align === 'bottom-mobile'
        ? 'items-end sm:items-center p-0 sm:p-4'
        : 'items-center p-3 sm:p-4';

  const initialY = align === 'top' ? -14 : align === 'bottom-mobile' ? 40 : 20;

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
            initial={{ opacity: 0, y: initialY, scale: 0.965 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: align === 'top' ? -12 : 120, scale: 0.965 }}
            transition={SPRING_SHEET}
            drag={enableSwipe ? 'y' : false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.7 }}
            dragSnapToOrigin
            onDragEnd={
              enableSwipe
                ? (_, info) => {
                    if (info.offset.y > 105 || info.velocity.y > 460) {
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

/* -------------------------------------------------------------------------- */
/* Tactile Toast Host (mounted inside #root)                                   */
/* -------------------------------------------------------------------------- */

const TOAST_TONES: Record<ToastTone, string> = {
  default: 'border-slate-700/90 bg-slate-900/95 text-slate-100',
  success: 'border-emerald-500/40 bg-slate-900/95 text-emerald-200',
  warning: 'border-amber-500/40 bg-slate-900/95 text-amber-200',
  danger: 'border-rose-500/40 bg-slate-900/95 text-rose-200',
};

export function TactileToastHost() {
  const items = useToasts();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 md:bottom-5 right-3 sm:right-5 z-[60] flex flex-col gap-2 pointer-events-none max-w-xs w-[calc(100vw-1.5rem)]"
    >
      <AnimatePresence mode="popLayout">
        {items.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={SPRING_SHEET}
            className={`pointer-events-auto flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 shadow-2xl backdrop-blur-md ${TOAST_TONES[t.tone]}`}
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate">{t.message}</div>
              {t.detail && (
                <div className="text-[11px] text-slate-400 truncate">{t.detail}</div>
              )}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {t.action && (
                <button
                  type="button"
                  onClick={() => {
                    t.action?.onClick();
                    dismissToast(t.id);
                  }}
                  className="rounded-md border border-slate-700 bg-slate-800 hover:bg-slate-700 px-2 py-1 text-[11px] font-medium text-slate-100 cursor-pointer tactile-press"
                >
                  {t.action.label}
                </button>
              )}
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                aria-label="Dismiss notification"
                className="rounded-md p-1 text-slate-400 hover:text-slate-100 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
