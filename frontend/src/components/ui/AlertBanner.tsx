import type { ReactNode } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";

interface AlertBannerProps {
  variant: "info" | "warning" | "error" | "success";
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}

const VARIANT_STYLES = {
  info: {
    container: "bg-[#F6F8F7] border-[#D9E1DD] text-[#253746]",
    accent: "border-l-4 border-l-[#20283A]",
    icon: Info,
    iconColor: "text-[#20283A]",
  },
  warning: {
    container: "bg-amber-50/70 border-amber-300 text-amber-950",
    accent: "border-l-4 border-l-amber-700",
    icon: AlertTriangle,
    iconColor: "text-amber-800",
  },
  error: {
    container: "bg-red-50/80 border-red-300 text-red-950",
    accent: "border-l-4 border-l-[#B42318]",
    icon: AlertCircle,
    iconColor: "text-[#B42318]",
  },
  success: {
    container: "bg-emerald-50/70 border-emerald-300 text-emerald-950",
    accent: "border-l-4 border-l-[#168447]",
    icon: CheckCircle2,
    iconColor: "text-[#168447]",
  },
} as const;

export function AlertBanner({ variant, title, children, action }: AlertBannerProps) {
  const style = VARIANT_STYLES[variant];
  const Icon = style.icon;

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`border rounded-xs px-4 py-3 ${style.container} ${style.accent}`}
    >
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
          <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${style.iconColor}`} aria-hidden="true" />
          <div className="space-y-0.5 min-w-0">
            <p className="text-sm font-semibold m-0">{title}</p>
            {children && <div className="text-xs leading-relaxed">{children}</div>}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}
