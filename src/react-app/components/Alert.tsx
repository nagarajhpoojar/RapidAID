import { useState, useEffect } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/react-app/lib/utils";

export type AlertType = "info" | "success" | "warning" | "error";

export interface AlertMessage {
  id: string;
  type: AlertType;
  title: string;
  message: string;
  duration?: number; // ms, 0 = persistent
}

interface AlertProps {
  alerts: AlertMessage[];
  onDismiss: (id: string) => void;
}

export default function AlertContainer({ alerts, onDismiss }: AlertProps) {
  return (
    <div className="fixed top-20 right-4 z-50 space-y-2 max-w-sm">
      {alerts.map((alert) => (
        <AlertItem
          key={alert.id}
          alert={alert}
          onDismiss={onDismiss}
        />
      ))}
    </div>
  );
}

function AlertItem({ alert, onDismiss }: { alert: AlertMessage; onDismiss: (id: string) => void }) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (alert.duration && alert.duration > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(() => onDismiss(alert.id), 300);
      }, alert.duration);
      return () => clearTimeout(timer);
    }
  }, [alert, onDismiss]);

  const styles = {
    info: {
      bg: "bg-blue-500/10",
      border: "border-blue-500/30",
      icon: "text-blue-500",
      title: "text-blue-700",
    },
    success: {
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/30",
      icon: "text-emerald-500",
      title: "text-emerald-700",
    },
    warning: {
      bg: "bg-amber-500/10",
      border: "border-amber-500/30",
      icon: "text-amber-500",
      title: "text-amber-700",
    },
    error: {
      bg: "bg-red-500/10",
      border: "border-red-500/30",
      icon: "text-red-500",
      title: "text-red-700",
    },
  };

  const style = styles[alert.type];

  const iconMap = {
    info: Info,
    success: CheckCircle2,
    warning: AlertTriangle,
    error: AlertCircle,
  };

  const Icon = iconMap[alert.type];

  if (!isVisible) return null;

  return (
    <div
      className={cn(
        "glass rounded-lg border p-4 shadow-xl transition-all duration-300 flex gap-3",
        `${style.bg} ${style.border}`,
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
      )}
    >
      <Icon className={cn("h-5 w-5 flex-shrink-0 mt-0.5", style.icon)} />
      <div className="flex-1">
        <h3 className={cn("font-semibold text-sm", style.title)}>{alert.title}</h3>
        <p className="text-xs text-muted-foreground mt-0.5">{alert.message}</p>
      </div>
      <button
        onClick={() => {
          setIsVisible(false);
          setTimeout(() => onDismiss(alert.id), 300);
        }}
        className="flex-shrink-0 text-muted-foreground hover:text-foreground transition-colors"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
