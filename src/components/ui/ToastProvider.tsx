
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  CheckCircle2,
  XCircle,
  Info,
  AlertTriangle,
  X,
} from "lucide-react";

type ToastType = "success" | "error" | "info" | "warning";

type ToastMessage = {
  id: number;
  type: ToastType;
  title: string;
  message?: string;
};

type ToastContextType = {
  success: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
  warning: (title: string, message?: string) => void;
};

const ToastContext = createContext<ToastContextType | null>(null);

let toastId = 0;

const toastStyles = {
  success: {
    icon: CheckCircle2,
    iconClass: "text-green-600",
    borderClass: "border-l-green-500",
    progressClass: "bg-green-500",
  },
  error: {
    icon: XCircle,
    iconClass: "text-red-600",
    borderClass: "border-l-red-500",
    progressClass: "bg-red-500",
  },
  info: {
    icon: Info,
    iconClass: "text-blue-600",
    borderClass: "border-l-blue-500",
    progressClass: "bg-blue-500",
  },
  warning: {
    icon: AlertTriangle,
    iconClass: "text-amber-600",
    borderClass: "border-l-amber-500",
    progressClass: "bg-amber-500",
  },
};

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: ToastMessage;
  onDismiss: (id: number) => void;
}) {
  const style = toastStyles[toast.type];
  const Icon = style.icon;

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      onDismiss(toast.id);
    }, 3000);

    return () => window.clearTimeout(timeout);
  }, [toast.id, onDismiss]);

  return (
    <div
      role={toast.type === "error" ? "alert" : "status"}
      className={`pointer-events-auto relative flex w-full items-start gap-3 overflow-hidden rounded-xl border border-slate-200 border-l-4 ${style.borderClass} bg-white p-4 shadow-xl shadow-slate-900/10 animate-in slide-in-from-right-5 fade-in duration-300`}
    >
      <Icon
        className={`mt-0.5 size-5 shrink-0 ${style.iconClass}`}
      />

      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-slate-900">
          {toast.title}
        </p>

        {toast.message && (
          <p className="mt-1 text-xs leading-5 text-slate-500">
            {toast.message}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="shrink-0 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
      >
        <X className="size-4" />
      </button>

      {/* Auto-dismiss progress indicator */}
      <div
        className={`absolute bottom-0 left-0 h-0.5 w-full origin-left ${style.progressClass} toast-progress`}
      />
    </div>
  );
}

export function ToastProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((current) =>
      current.filter((toast) => toast.id !== id)
    );
  }, []);

  const showToast = useCallback(
    (
      type: ToastType,
      title: string,
      message?: string
    ) => {
      const id = ++toastId;

      setToasts((current) => [
        ...current,
        {
          id,
          type,
          title,
          message,
        },
      ]);
    },
    []
  );

  const success = useCallback(
    (title: string, message?: string) =>
      showToast("success", title, message),
    [showToast]
  );

  const error = useCallback(
    (title: string, message?: string) =>
      showToast("error", title, message),
    [showToast]
  );

  const info = useCallback(
    (title: string, message?: string) =>
      showToast("info", title, message),
    [showToast]
  );

  const warning = useCallback(
    (title: string, message?: string) =>
      showToast("warning", title, message),
    [showToast]
  );

  const value = useMemo(
    () => ({
      success,
      error,
      info,
      warning,
    }),
    [success, error, info, warning]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        className="pointer-events-none fixed right-4 top-4 z-[9999] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3"
        aria-live="polite"
        aria-atomic="false"
      >
        {toasts.map((toast) => (
          <ToastItem
            key={toast.id}
            toast={toast}
            onDismiss={dismiss}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error(
      "useToast must be used inside ToastProvider"
    );
  }

  return context;
}
