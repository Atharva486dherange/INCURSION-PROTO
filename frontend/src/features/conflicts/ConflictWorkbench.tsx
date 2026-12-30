import { useState } from "react";
import { AlertTriangle, CheckCircle2, History, Info, RefreshCw } from "lucide-react";

import { useCaseProfile } from "../../app/CaseContext";
import { AlertBanner } from "../../components/ui/AlertBanner";
import { ConflictStatusBadge } from "../../components/ui/EligibilityStatus";
import type { ConflictResolutionAction } from "../../lib/types";

function auditActionLabel(action: string): string {
  const labels: Record<string, string> = {
    CONFLICT_DETECTED: "Difference found",
    CONFLICT_TRIGGERED: "Sample difference loaded",
    CONFLICT_CONFIRM_A: "Confirmed Value A",
    CONFLICT_CONFIRM_B: "Confirmed Value B",
    CONFLICT_CORRECTED_VALUE: "Corrected amount saved",
    CONFLICT_KEEP_UNRESOLVED: "Left for review",
    DEMO_PROFILE_LOADED: "Demo profile loaded",
    PROFILE_UPDATED: "Profile updated",
    DOCUMENTS_CHECKED: "Documents checked",
  };
  return labels[action] ?? action.replaceAll("_", " ").toLocaleLowerCase();
}

export function ConflictWorkbench() {
  const { conflicts, auditEvents, resolveConflict, triggerSeededConflict, syncStatus, retrySync } = useCaseProfile();
  const [selectedActionById, setSelectedActionById] = useState<
    Record<string, ConflictResolutionAction | "">
  >({});
  const [correctedInputs, setCorrectedInputs] = useState<Record<string, string>>({});
  const [errorById, setErrorById] = useState<Record<string, string>>({});

  function handleContinueResolution(conflictId: string) {
    const choice = selectedActionById[conflictId];
    if (!choice) {
      setErrorById((prev) => ({
        ...prev,
        [conflictId]: "Please choose one option below before continuing. NagrikSetu never auto-selects a value.",
      }));
      return;
    }

    if (choice === "CORRECTED_VALUE") {
      const raw = (correctedInputs[conflictId] ?? "").trim();
      const parsed = Number(raw);
      if (!raw || !Number.isFinite(parsed) || parsed < 0 || parsed > 100000000) {
        setErrorById((prev) => ({
          ...prev,
          [conflictId]: "Enter a valid non-negative numeric income in ₹.",
        }));
        return;
      }
      setErrorById((prev) => ({ ...prev, [conflictId]: "" }));
      resolveConflict(conflictId, "CORRECTED_VALUE", parsed);
      return;
    }

    setErrorById((prev) => ({ ...prev, [conflictId]: "" }));
    resolveConflict(conflictId, choice);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-[#5B6875] m-0">
          Both values are preserved with source provenance. Choose explicitly or mark for manual review.
        </p>

        <button
          type="button"
          onClick={triggerSeededConflict}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#CBD5E1] text-[#18344F] bg-white rounded-sm hover:bg-[#F8FAFC] cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Load sample conflict</span>
        </button>
      </div>

      {syncStatus === "loading" && <p role="status" className="text-sm">Checking the saved case…</p>}
      {syncStatus === "error" && (
        <p role="alert" className="text-sm">
          The case service is unavailable. <button type="button" onClick={retrySync} className="underline">Retry</button>
        </p>
      )}
      {conflicts.length === 0 && syncStatus !== "ready" ? null : conflicts.length === 0 ? (
        <AlertBanner variant="success" title="No Conflicts Detected">
          No conflicting sample records are attached to this case.
        </AlertBanner>
      ) : (
        <div className="space-y-5">
          {conflicts.map((conflict) => {
            const isUnresolved =
              conflict.status === "UNRESOLVED" || conflict.status === "KEPT_FOR_MANUAL_REVIEW";
            const chosenAction = selectedActionById[conflict.id] ?? "";

            return (
              <section
                key={conflict.id}
                aria-labelledby={`conflict-heading-${conflict.id}`}
                className="bg-white border border-[#E2E8F0] rounded-md shadow-xs overflow-hidden p-5 sm:p-6 space-y-5"
              >
                {/* Top Soft Amber Conflict Header matching Panel 7 */}
                <div className="bg-[#FFF8EC] border border-[#F3D9A6] rounded-md p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    {isUnresolved ? (
                      <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="w-6 h-6 text-[#168447] shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <div className="space-y-1">
                      <h3 id={`conflict-heading-${conflict.id}`} className="text-base font-bold text-[#18344F] m-0">
                        We found different information
                      </h3>
                      <p className="text-xs sm:text-sm text-[#334155] m-0">
                        {conflict.fieldLabel}: shown as <strong>{conflict.valueA}</strong> ({conflict.sourceA} ·{" "}
                        {conflict.sourceADate}) and <strong>{conflict.valueB}</strong> ({conflict.sourceB} ·{" "}
                        {conflict.sourceBDate}). Please confirm which one is correct.
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <ConflictStatusBadge status={conflict.status} />
                  </div>
                </div>

                {/* Unselected Radio Cards matching Panel 7 (never auto-selected) */}
                <fieldset disabled={syncStatus !== "ready" || !isUnresolved} className="border-0 p-0 m-0 space-y-2.5">
                  <legend className="sr-only">Choose how to handle {conflict.fieldLabel}</legend>

                  <label
                    className={`flex items-center justify-between gap-3 p-3.5 border rounded-sm cursor-pointer transition-colors ${
                      chosenAction === "CONFIRM_A"
                        ? "border-[#168447] bg-[#ECF7F1]"
                        : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1]"
                    }`}
                  >
                    <span className="flex items-center gap-3 text-sm text-[#18344F]">
                      <input
                        type="radio"
                        name={`conflict-choice-${conflict.id}`}
                        checked={chosenAction === "CONFIRM_A"}
                        onChange={() => setSelectedActionById((prev) => ({ ...prev, [conflict.id]: "CONFIRM_A" }))}
                        className="w-4 h-4 accent-[#168447]"
                      />
                      <span>
                        <strong>{conflict.valueA}</strong>{" "}
                        <span className="text-[#5B6875]">(from {conflict.sourceA})</span>
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => resolveConflict(conflict.id, "CONFIRM_A", null)}
                      className="text-xs font-semibold text-[#18344F] underline bg-transparent border-0 cursor-pointer shrink-0"
                    >
                      Confirm Value A ({conflict.valueA})
                    </button>
                  </label>

                  <label
                    className={`flex items-center justify-between gap-3 p-3.5 border rounded-sm cursor-pointer transition-colors ${
                      chosenAction === "CONFIRM_B"
                        ? "border-[#168447] bg-[#ECF7F1]"
                        : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1]"
                    }`}
                  >
                    <span className="flex items-center gap-3 text-sm text-[#18344F]">
                      <input
                        type="radio"
                        name={`conflict-choice-${conflict.id}`}
                        checked={chosenAction === "CONFIRM_B"}
                        onChange={() => setSelectedActionById((prev) => ({ ...prev, [conflict.id]: "CONFIRM_B" }))}
                        className="w-4 h-4 accent-[#168447]"
                      />
                      <span>
                        <strong>{conflict.valueB}</strong>{" "}
                        <span className="text-[#5B6875]">(from {conflict.sourceB})</span>
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => resolveConflict(conflict.id, "CONFIRM_B", null)}
                      className="text-xs font-semibold text-[#168447] underline bg-transparent border-0 cursor-pointer shrink-0"
                    >
                      Confirm Value B ({conflict.valueB})
                    </button>
                  </label>

                  <label
                    className={`flex flex-col gap-2.5 p-3.5 border rounded-sm cursor-pointer transition-colors ${
                      chosenAction === "CORRECTED_VALUE"
                        ? "border-[#168447] bg-[#ECF7F1]"
                        : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1]"
                    }`}
                  >
                    <span className="flex items-center gap-3 text-sm text-[#18344F]">
                      <input
                        type="radio"
                        name={`conflict-choice-${conflict.id}`}
                        checked={chosenAction === "CORRECTED_VALUE"}
                        onChange={() =>
                          setSelectedActionById((prev) => ({ ...prev, [conflict.id]: "CORRECTED_VALUE" }))
                        }
                        className="w-4 h-4 accent-[#168447]"
                      />
                      <span className="font-medium">Enter a corrected annual income (₹)</span>
                    </span>
                    {chosenAction === "CORRECTED_VALUE" && (
                      <div className="pl-7 max-w-xs">
                        <label htmlFor={`corrected-${conflict.id}`} className="sr-only">
                          Corrected annual income (₹)
                        </label>
                        <input
                          id={`corrected-${conflict.id}`}
                          type="number"
                          inputMode="numeric"
                          placeholder="e.g., 265000"
                          value={correctedInputs[conflict.id] ?? ""}
                          onChange={(e) =>
                            setCorrectedInputs((prev) => ({ ...prev, [conflict.id]: e.target.value }))
                          }
                          className="ns-input w-full px-3 py-1.5 text-sm bg-white"
                        />
                      </div>
                    )}
                  </label>

                  <label
                    className={`flex items-center gap-3 p-3.5 border rounded-sm cursor-pointer transition-colors ${
                      chosenAction === "KEEP_UNRESOLVED"
                        ? "border-[#168447] bg-[#ECF7F1]"
                        : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1]"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`conflict-choice-${conflict.id}`}
                      checked={chosenAction === "KEEP_UNRESOLVED"}
                      onChange={() =>
                        setSelectedActionById((prev) => ({ ...prev, [conflict.id]: "KEEP_UNRESOLVED" }))
                      }
                      className="w-4 h-4 accent-[#168447]"
                    />
                    <span className="text-sm text-[#18344F]">Keep unresolved / flag for manual review</span>
                  </label>
                </fieldset>

                {errorById[conflict.id] && (
                  <p role="alert" className="text-xs font-medium text-[#B42318] m-0">
                    {errorById[conflict.id]}
                  </p>
                )}

                {/* Soft Blue Footer Banner + Continue Action matching Panel 7 */}
                <div className="bg-[#EDF5FB] border border-[#D1E3F0] rounded-sm px-4 py-3 flex items-center gap-2 text-xs sm:text-sm text-[#18344F]">
                  <Info className="w-4 h-4 text-[#1E4E79] shrink-0" aria-hidden="true" />
                  <span>This helps us verify your eligibility correctly.</span>
                </div>

                {conflict.resolvedValue && (
                  <p className="text-xs text-[#253746] bg-[#ECF7F1] border border-[#CFE8D9] px-3 py-2 rounded-sm m-0">
                    <strong>Latest Recorded Decision:</strong> {conflict.resolvedValue} ({conflict.resolvedAtIst})
                  </p>
                )}

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    disabled={syncStatus !== "ready" || !isUnresolved}
                    onClick={() => handleContinueResolution(conflict.id)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold bg-[#168447] hover:bg-[#116B3A] text-white rounded-sm cursor-pointer"
                  >
                    <span>Confirm Selection</span>
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Immutable Audit Trail */}
      <section aria-labelledby="audit-trail-heading" className="space-y-2">
        <h3 id="audit-trail-heading" className="text-sm font-bold text-[#18344F] flex items-center gap-1.5 m-0">
          <History className="w-4 h-4" aria-hidden="true" />
          <span>Audit Trail (Append-Only Changes)</span>
        </h3>

        <div className="ns-table-wrapper" tabIndex={0} role="region" aria-labelledby="audit-trail-heading">
          <table className="text-xs">
            <thead>
              <tr className="bg-[#EEF2F6] border-b border-[#E2E8F0] uppercase text-[#5B6875]">
                <th scope="col" className="py-2 px-3 font-semibold">Timestamp (IST)</th>
                <th scope="col" className="py-2 px-3 font-semibold">Actor</th>
                <th scope="col" className="py-2 px-3 font-semibold">Action</th>
                <th scope="col" className="py-2 px-3 font-semibold">Before</th>
                <th scope="col" className="py-2 px-3 font-semibold">After / note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {auditEvents.map((evt) => (
                <tr key={evt.id}>
                  <td className="py-2 px-3 whitespace-nowrap text-[#5B6875]">{evt.timestampIst}</td>
                  <td className="py-2 px-3 font-semibold">{evt.actor === "SYSTEM" ? "System" : evt.actor}</td>
                  <td className="py-2 px-3">{auditActionLabel(evt.action)}</td>
                  <td className="py-2 px-3 text-[#5B6875]">{evt.previousValue}</td>
                  <td className="py-2 px-3 text-[#18344F] font-medium">
                    {evt.newValue}
                    {evt.note && <span className="block text-[#5B6875] font-normal">{evt.note}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
