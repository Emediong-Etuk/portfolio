"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, CircleAlert, Loader2, X } from "lucide-react";
import clsx from "clsx";

export const inputClass =
  "w-full rounded-lg border border-[var(--surface-border)] bg-[var(--bg)] px-3 py-2 text-base text-[var(--text)] outline-none transition-colors placeholder:text-[var(--text-faint)] focus:border-[var(--color-accent-400)] sm:text-sm";

export const cardClass =
  "rounded-2xl border border-[var(--surface-border)] bg-[var(--surface)]";

const VARIANTS = {
  primary: "bg-[var(--color-accent-600)] text-white hover:bg-[var(--color-accent-700)]",
  secondary:
    "border border-[var(--surface-border)] text-[var(--text)] hover:border-[var(--text-faint)] hover:bg-[var(--bg-subtle)]",
  ghost: "text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)]",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

export function Button({
  variant = "secondary",
  busy = false,
  className,
  children,
  disabled,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof VARIANTS; busy?: boolean }) {
  return (
    <button
      type="button"
      disabled={disabled || busy}
      className={clsx(
        "inline-flex min-h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-medium transition-all active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50",
        VARIANTS[variant],
        className
      )}
      {...props}
    >
      {busy && <Loader2 size={13} className="animate-spin" />}
      {children}
    </button>
  );
}

export function IconButton({
  label,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={clsx(
        "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text)] disabled:opacity-30",
        className
      )}
      {...props}
    />
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--text-muted)]">
      {label}
      {children}
      {hint && <span className="font-normal">{hint}</span>}
    </label>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  hideLabel = false,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  hideLabel?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={label}
      onClick={() => onChange(!checked)}
      className="inline-flex min-h-9 items-center gap-2 text-xs text-[var(--text-muted)]"
    >
      <span
        className={clsx(
          "flex h-5 w-9 shrink-0 rounded-full p-0.5 transition-colors",
          checked ? "justify-end bg-[var(--color-accent-500)]" : "bg-[var(--text-faint)]"
        )}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 600, damping: 34 }}
          className="h-4 w-4 rounded-full bg-white shadow"
        />
      </span>
      {!hideLabel && label}
    </button>
  );
}

/** Native <dialog>: focus stays inside, Escape closes, focus returns after. */
export function Modal({
  title,
  onClose,
  children,
  size = "md",
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  size?: "sm" | "md";
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      dialog?.close();
      document.documentElement.style.overflow = "";
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className={clsx(
        "modal max-h-[88dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl border border-[var(--surface-border)] bg-[var(--surface)] text-[var(--text)] shadow-2xl",
        size === "sm" ? "max-w-md" : "max-w-2xl"
      )}
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[var(--surface-border)] bg-[var(--surface)] py-3 pl-6 pr-3">
        <h2 className="font-display text-base font-semibold">{title}</h2>
        <IconButton label="Close" onClick={onClose}>
          <X size={16} />
        </IconButton>
      </div>
      <div className="p-6">{children}</div>
    </dialog>
  );
}

export function ConfirmModal({
  title,
  message,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal title={title} onClose={onClose} size="sm">
      <p className="text-sm leading-relaxed text-[var(--text-muted)]">{message}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button onClick={onClose}>Cancel</Button>
        <Button
          variant="danger"
          busy={busy}
          onClick={async () => {
            setBusy(true);
            await onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

type Toast = { id: number; message: string; tone: "success" | "error" };
const ToastContext = createContext<(message: string, tone?: Toast["tone"]) => void>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);
  const region = useRef<HTMLDivElement>(null);

  // A popover sits above open dialogs. Reopening it moves it back on top.
  useEffect(() => {
    if (toasts.length === 0) return;
    region.current?.hidePopover?.();
    region.current?.showPopover?.();
  }, [toasts]);

  const show = useCallback((message: string, tone: Toast["tone"] = "success") => {
    const id = nextId.current++;
    setToasts([{ id, message, tone }]);
    setTimeout(() => setToasts((all) => all.filter((t) => t.id !== id)), tone === "error" ? 7000 : 3500);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        ref={region}
        popover="manual"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-6 top-auto m-0 w-auto overflow-visible bg-transparent p-0 text-[var(--text)] open:flex flex-col items-center gap-2"
      >
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="flex max-w-md items-center gap-2.5 rounded-xl border border-[var(--surface-border)] bg-[var(--surface)] px-4 py-3 text-sm shadow-xl"
            >
              {t.tone === "success" ? (
                <CheckCircle2 size={16} className="shrink-0 text-[var(--color-accent-500)]" />
              ) : (
                <CircleAlert size={16} className="shrink-0 text-red-500" />
              )}
              {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
