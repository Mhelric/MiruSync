import { useSyncExternalStore } from 'react';

export type ToastTone = 'default' | 'success' | 'warning' | 'danger';

export interface ToastItem {
  id: number;
  message: string;
  detail?: string;
  tone: ToastTone;
}

let nextId = 1;
let toasts: ToastItem[] = [];
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function pushToast(
  message: string,
  options?: {
    detail?: string;
    tone?: ToastTone;
    durationMs?: number;
  }
) {
  const id = nextId++;
  const item: ToastItem = {
    id,
    message,
    detail: options?.detail,
    tone: options?.tone ?? 'default',
  };
  toasts = [...toasts.slice(-1), item];
  emit();

  window.setTimeout(() => dismissToast(id), options?.durationMs ?? 2400);
  return id;
}

export function dismissToast(id: number) {
  const next = toasts.filter((t) => t.id !== id);
  if (next.length !== toasts.length) {
    toasts = next;
    emit();
  }
}

export function useToasts() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => toasts,
    () => toasts
  );
}
