import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Eye,
  HelpCircle,
  MinusCircle,
  XCircle,
} from "lucide-react";

import type { CandidateMatchStatus, ConflictStatus, RuleStatus, VerificationStatus } from "../../lib/types";
import type { ServerEvaluation } from "../../lib/api";

export const readinessLabels: Record<ServerEvaluation["aggregate_status"], string> = {
  READY_FOR_OFFICIAL_HANDOVER: "Ready for official review",
  MORE_INFORMATION_REQUIRED: "More information required",
  MANUAL_REVIEW_REQUIRED: "Manual review required",
  NOT_A_MATCH_BASED_ON_KNOWN_FACTS: "A listed condition does not match",
};

interface CandidateStatusBadgeProps {
  status: CandidateMatchStatus;
}

const CANDIDATE_MAP: Record<
  CandidateMatchStatus,
  { label: string; classes: string; Icon: typeof CheckCircle2 }
> = {
  POTENTIAL_MATCH: {
    label: "Potential Match",
    classes: "bg-emerald-50 text-[#168447] border-[#168447]",
    Icon: CheckCircle2,
  },
  MORE_INFORMATION_REQUIRED: {
    label: "More Information Needed",
    classes: "bg-amber-50 text-amber-950 border-amber-500",
    Icon: HelpCircle,
  },
  MANUAL_REVIEW: {
    label: "Review Required",
    classes: "bg-[#EEF2F5] text-[#20283A] border-[#9FB0BE]",
    Icon: Eye,
  },
  NOT_A_MATCH_BASED_ON_KNOWN_FACTS: {
    label: "Not a Match (Known Facts)",
    classes: "bg-red-50 text-[#B42318] border-red-400",
    Icon: XCircle,
  },
};

export function EligibilityStatus({ status }: CandidateStatusBadgeProps) {
  const cfg = CANDIDATE_MAP[status];
  const Icon = cfg.Icon;

  return (
    <span
      className={`ns-badge inline-flex items-center gap-1.5 px-2 py-0.5 text-sm font-semibold border rounded-xs ${cfg.classes}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  );
}

interface RuleStatusBadgeProps {
  status: RuleStatus;
}

const RULE_MAP: Record<RuleStatus, { label: string; classes: string; Icon: typeof CheckCircle2 }> = {
  PASS: {
    label: "PASS",
    classes: "bg-emerald-50 text-[#168447] border-[#168447]",
    Icon: CheckCircle2,
  },
  FAIL: {
    label: "FAIL",
    classes: "bg-red-50 text-[#B42318] border-red-400",
    Icon: XCircle,
  },
  UNKNOWN: {
    label: "UNKNOWN",
    classes: "bg-amber-50 text-amber-950 border-amber-500",
    Icon: HelpCircle,
  },
  NEEDS_EVIDENCE: {
    label: "NEEDS EVIDENCE",
    classes: "bg-sky-50 text-[#20283A] border-sky-600",
    Icon: ClipboardList,
  },
  MANUAL_REVIEW: {
    label: "MANUAL REVIEW",
    classes: "bg-[#EEF2F5] text-[#20283A] border-[#9FB0BE]",
    Icon: AlertTriangle,
  },
  NOT_APPLICABLE: {
    label: "NOT APPLICABLE",
    classes: "bg-white text-[#69737D] border-[#D9E1DD]",
    Icon: MinusCircle,
  },
};

export function RuleStatusBadge({ status }: RuleStatusBadgeProps) {
  const cfg = RULE_MAP[status];
  const Icon = cfg.Icon;

  return (
    <span
      className={`ns-badge inline-flex items-center gap-1 px-2 py-0.5 text-sm font-semibold border rounded-xs ${cfg.classes}`}
    >
      <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  );
}

const VERIFICATION_MAP: Record<VerificationStatus, { label: string; classes: string }> = {
  VERIFIED: {
    label: "Verified Source",
    classes: "bg-emerald-50 text-[#168447] border-[#168447]",
  },
  NEEDS_REVIEW: {
    label: "Source Review Pending",
    classes: "bg-amber-50 text-amber-950 border-amber-400",
  },
  DRAFT: {
    label: "Draft",
    classes: "bg-[#EEF2F5] text-[#253746] border-[#D9E1DD]",
  },
  SUPERSEDED: {
    label: "Superseded",
    classes: "bg-slate-200 text-[#253746] border-[#9FB0BE]",
  },
  DEMO_ONLY: {
    label: "Synthetic Demo",
    classes: "bg-[#EEF2F5] text-[#20283A] border-[#9FB0BE]",
  },
};

export function VerificationStatusBadge({ status }: { status: VerificationStatus }) {
  const cfg = VERIFICATION_MAP[status];

  return (
    <span
      className={`ns-badge inline-flex items-center px-2 py-0.5 text-sm font-medium border rounded-xs ${cfg.classes}`}
    >
      {cfg.label}
    </span>
  );
}

const CONFLICT_MAP: Record<ConflictStatus, { label: string; classes: string }> = {
  UNRESOLVED: {
    label: "UNRESOLVED · ACTION REQUIRED",
    classes: "bg-red-50 text-[#B42318] border-red-400",
  },
  RESOLVED_CONFIRMED_A: {
    label: "RESOLVED (SOURCE A CONFIRMED)",
    classes: "bg-emerald-50 text-[#168447] border-[#168447]",
  },
  RESOLVED_CONFIRMED_B: {
    label: "RESOLVED (SOURCE B CONFIRMED)",
    classes: "bg-emerald-50 text-[#168447] border-[#168447]",
  },
  RESOLVED_CORRECTED: {
    label: "RESOLVED (CORRECTED VALUE)",
    classes: "bg-emerald-50 text-[#168447] border-[#168447]",
  },
  KEPT_FOR_MANUAL_REVIEW: {
    label: "KEPT FOR MANUAL REVIEW",
    classes: "bg-amber-50 text-amber-950 border-amber-500",
  },
};

export function ConflictStatusBadge({ status }: { status: ConflictStatus }) {
  const cfg = CONFLICT_MAP[status];
  return (
    <span
      className={`ns-badge inline-flex items-center px-2 py-0.5 text-sm font-semibold border rounded-xs ${cfg.classes}`}
    >
      {cfg.label}
    </span>
  );
}
