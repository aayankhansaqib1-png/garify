import { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Search,
  X,
} from 'lucide-react';
import type { DiagnosticFault } from '../data/diagnostics';
import type { InspectorZone } from '../data/mods';
import {
  formatPkr,
  getCompatibleFaultsForCar,
  type SimulationResult,
} from '../engine/physics';
import { DynoChart } from './DynoChart';

interface DiagnosticStudioProps {
  simulation: SimulationResult;
  activeFaultIds: string[];
  onToggleFault: (faultId: string) => void;
  onClearFaults: () => void;
  onInspectZone: (zone: InspectorZone) => void;
}

const QUICK_SYMPTOMS = [
  'All',
  'Loss of Torque',
  'Cylinder Misfire / Rough Idle',
  'Poor Fuel Average',
  'Engine Overheating',
  'Hard Starting',
] as const;

export function DiagnosticStudio({
  simulation,
  activeFaultIds,
  onToggleFault,
  onClearFaults,
  onInspectZone,
}: DiagnosticStudioProps) {
  const [query, setQuery] = useState('');
  const [selectedSymptom, setSelectedSymptom] =
    useState<(typeof QUICK_SYMPTOMS)[number]>('All');
  const [expandedFaultId, setExpandedFaultId] = useState<string | null>(
    'fault-p0300-misfire'
  );

  const compatibleFaults = useMemo(
    () =>
      getCompatibleFaultsForCar(
        simulation.car,
        simulation.activeMods.map((m) => m.id)
      ),
    [simulation.car, simulation.activeMods]
  );

  const filteredFaults = useMemo(() => {
    const q = query.trim().toLowerCase();
    return compatibleFaults.filter((fault) => {
      if (selectedSymptom !== 'All') {
        const matchesSymptom =
          fault.primarySymptom === selectedSymptom ||
          fault.symptoms.some(
            (s) => s.toLowerCase() === selectedSymptom.toLowerCase()
          );
        if (!matchesSymptom) return false;
      }
      if (!q) return true;
      return (
        fault.obdCode.toLowerCase().includes(q) ||
        fault.title.toLowerCase().includes(q) ||
        fault.subsystem.toLowerCase().includes(q) ||
        fault.summary.toLowerCase().includes(q) ||
        fault.symptoms.some((s) => s.toLowerCase().includes(q)) ||
        fault.rankedCauses.some((c) => c.cause.toLowerCase().includes(q))
      );
    });
  }, [compatibleFaults, query, selectedSymptom]);

  const handleToggleAndFocus = (fault: DiagnosticFault) => {
    onToggleFault(fault.id);
    if (!activeFaultIds.includes(fault.id)) {
      setExpandedFaultId(fault.id);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      {/* Left Column: Search + Fault Simulator Rows & Playbooks */}
      <div className="space-y-6 lg:col-span-7">
        {/* Search & Filter Card */}
        <div className="studio-card p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                OBD-II &amp; Symptom Index
              </div>
              <h2 className="mt-1 text-base font-semibold text-[#09090B]">
                Diagnostic &amp; Fault Finder
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                Search local workshop symptoms or error codes, then toggle any fault to simulate live torque and mileage degradation.
              </p>
            </div>
            {simulation.activeFaults.length > 0 && (
              <button
                type="button"
                onClick={onClearFaults}
                className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-xs font-medium text-[#DC2626] transition-colors hover:bg-red-100 whitespace-nowrap"
              >
                <X className="h-3.5 w-3.5" />
                <span>Clear {simulation.activeFaults.length} Faults</span>
              </button>
            )}
          </div>

          <div className="relative mt-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search OBD code (P0300, P0171, P0420, P0335) or symptom..."
              className="w-full rounded-xl border border-zinc-200 bg-[#F5F5F7] py-2.5 pl-10 pr-4 text-xs text-[#09090B] placeholder:text-zinc-400 transition-colors focus:border-zinc-400 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {QUICK_SYMPTOMS.map((sym) => {
              const active = selectedSymptom === sym;
              return (
                <button
                  key={sym}
                  type="button"
                  onClick={() => setSelectedSymptom(sym)}
                  className={`rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#18181B] text-white'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200/80'
                  }`}
                >
                  {sym}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selectable Fault List */}
        <div className="studio-card divide-y divide-zinc-100 overflow-hidden">
          {filteredFaults.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm text-zinc-600">
                No diagnostic faults match &ldquo;{query || selectedSymptom}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedSymptom('All');
                }}
                className="mt-3 rounded-full bg-[#18181B] px-4 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
              >
                Reset Search
              </button>
            </div>
          ) : (
            filteredFaults.map((fault) => {
              const isActive = activeFaultIds.includes(fault.id);
              const isExpanded = expandedFaultId === fault.id;
              const minRepair = Math.min(...fault.repairSolutions.map((r) => r.minPkr));

              return (
                <article
                  key={fault.id}
                  className={`transition-colors ${
                    isActive ? 'bg-red-50/40' : 'hover:bg-zinc-50/70'
                  }`}
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums ${
                              isActive
                                ? 'bg-[#DC2626] text-white'
                                : 'bg-red-50 text-[#DC2626]'
                            }`}
                          >
                            {fault.obdCode}
                          </span>
                          <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700">
                            {fault.subsystem}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-medium ${
                              fault.severity === 'Critical'
                                ? 'text-[#DC2626]'
                                : 'text-zinc-500'
                            }`}
                          >
                            {fault.severity === 'Critical' ? (
                              <AlertOctagon className="h-3.5 w-3.5" />
                            ) : (
                              <AlertTriangle className="h-3.5 w-3.5" />
                            )}
                            {fault.severity}
                          </span>
                        </div>

                        <h3 className="mt-2.5 text-sm font-semibold text-[#09090B]">
                          {fault.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                          {fault.summary}
                        </p>

                        {/* Penalty Metrics */}
                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs tabular-nums">
                          {fault.penalties.torquePct !== 0 && (
                            <span className="font-medium text-[#DC2626]">
                              {fault.penalties.torquePct}% Torque
                            </span>
                          )}
                          {fault.penalties.hpPct !== 0 && (
                            <span className="font-medium text-[#DC2626]">
                              {fault.penalties.hpPct}% HP
                            </span>
                          )}
                          {fault.penalties.fuelEconomyPct !== 0 && (
                            <span className="text-zinc-600">
                              {fault.penalties.fuelEconomyPct}% km/L
                            </span>
                          )}
                          {fault.penalties.brakingGripPct && (
                            <span className="font-medium text-[#DC2626]">
                              {fault.penalties.brakingGripPct}% Braking
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Right-aligned Toggle Switch & Minimum Repair Cost */}
                      <div className="flex shrink-0 flex-col items-end gap-2">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isActive}
                          aria-label={`${isActive ? 'Clear' : 'Simulate'} ${fault.obdCode} ${fault.title}`}
                          onClick={() => handleToggleAndFocus(fault)}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 ${
                            isActive ? 'bg-[#DC2626]' : 'bg-zinc-200 hover:bg-zinc-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform duration-150 ${
                              isActive ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                        <span className="font-mono text-[11px] text-zinc-500 tabular-nums whitespace-nowrap">
                          from {formatPkr(minRepair)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedFaultId(isExpanded ? null : fault.id)
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#09090B] hover:text-zinc-600"
                      >
                        <span>{isExpanded ? 'Hide fix playbook' : 'Root causes & fix playbook'}</span>
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onInspectZone(fault.inspectorZone)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 transition-colors hover:text-[#09090B]"
                      >
                        <span>View on System Map</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Expandable Root Cause & Repair Playbook */}
                  {isExpanded && (
                    <div className="border-t border-zinc-100 bg-[#FAFAFA] px-6 py-5 space-y-6">
                      {/* Symptoms */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {fault.symptoms.map((s) => (
                          <span
                            key={s}
                            className="rounded-full bg-zinc-200/70 px-2.5 py-1 text-[11px] font-medium text-zinc-700"
                          >
                            {s}
                          </span>
                        ))}
                      </div>

                      {/* Ranked Root Causes */}
                      <div>
                        <h4 className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                          Ranked Root Causes
                        </h4>
                        <div className="mt-3 space-y-3.5">
                          {fault.rankedCauses.map((rc, idx) => (
                            <div key={rc.cause} className="space-y-1.5">
                              <div className="flex items-center justify-between gap-4 text-xs">
                                <span className="font-medium text-[#09090B]">
                                  {idx + 1}. {rc.cause}
                                </span>
                                <span className="font-mono font-semibold text-[#09090B] tabular-nums">
                                  {rc.probabilityPct}%
                                </span>
                              </div>
                              <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200">
                                <div
                                  className="h-full rounded-full bg-[#18181B]"
                                  style={{ width: `${rc.probabilityPct}%` }}
                                />
                              </div>
                              <p className="text-xs leading-relaxed text-zinc-500">
                                {rc.localContext}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Step-by-Step Diagnostic Checks */}
                      <div>
                        <h4 className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                          Diagnostic Verification Steps
                        </h4>
                        <ol className="mt-2.5 space-y-2 text-xs text-zinc-700">
                          {fault.diagnosticSteps.map((step, i) => (
                            <li key={step} className="flex gap-3 leading-relaxed">
                              <span className="font-mono font-semibold text-zinc-400 tabular-nums">
                                0{i + 1}
                              </span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>

                      {/* Repair Solutions & PKR Table */}
                      <div>
                        <h4 className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                          Repair Solutions &amp; Local Cost Estimate
                        </h4>
                        <div className="mt-2.5 overflow-x-auto rounded-xl border border-zinc-200 bg-white">
                          <table className="w-full text-left text-xs">
                            <thead className="border-b border-zinc-100 text-[11px] uppercase tracking-wider text-zinc-500">
                              <tr>
                                <th className="px-4 py-2.5 font-medium">Solution</th>
                                <th className="px-4 py-2.5 font-medium">Parts</th>
                                <th className="px-4 py-2.5 font-medium">Labor</th>
                                <th className="px-4 py-2.5 text-right font-medium">Level</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-100">
                              {fault.repairSolutions.map((sol) => (
                                <tr key={sol.solution}>
                                  <td className="px-4 py-3 font-medium text-[#09090B]">
                                    {sol.solution}
                                  </td>
                                  <td className="px-4 py-3 font-mono text-zinc-700 tabular-nums whitespace-nowrap">
                                    {sol.partsPkrRange}
                                  </td>
                                  <td className="px-4 py-3 font-mono text-zinc-500 tabular-nums whitespace-nowrap">
                                    {sol.laborPkrRange}
                                  </td>
                                  <td className="px-4 py-3 text-right whitespace-nowrap">
                                    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-700">
                                      {sol.difficulty}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>

      {/* Right Sticky Column: Live Fault Telemetry & Dyno Degradation */}
      <aside className="space-y-6 lg:col-span-5 lg:sticky lg:top-[84px]">
        <div className="studio-card p-6">
          <div className="flex items-center justify-between gap-2 border-b border-zinc-100 pb-4">
            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                Vehicle Health
              </div>
              <h3 className="mt-0.5 text-base font-semibold text-[#09090B]">
                {simulation.activeFaults.length === 0
                  ? 'All Systems Nominal'
                  : `${simulation.activeFaults.length} Active Fault${
                      simulation.activeFaults.length > 1 ? 's' : ''
                    }`}
              </h3>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                simulation.activeFaults.length === 0
                  ? 'bg-emerald-50 text-[#16A34A]'
                  : 'bg-red-50 text-[#DC2626]'
              }`}
            >
              {simulation.activeFaults.length === 0 ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Healthy</span>
                </>
              ) : (
                <>
                  <AlertOctagon className="h-3.5 w-3.5" />
                  <span>Degraded</span>
                </>
              )}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-6">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-zinc-500">
                Effective Torque
              </div>
              <div className="mt-1.5 flex items-baseline gap-2 font-mono tabular-nums">
                <span className="text-2xl font-semibold text-[#09090B]">
                  {simulation.currentPeakTorque.toFixed(1)}
                </span>
                <span className="text-xs text-zinc-500">Nm</span>
              </div>
              <div
                className={`mt-1 font-mono text-[11px] tabular-nums ${
                  simulation.torqueDelta < 0
                    ? 'text-[#DC2626]'
                    : simulation.torqueDelta > 0
                      ? 'text-[#16A34A]'
                      : 'text-zinc-400'
                }`}
              >
                {simulation.torqueDelta > 0 ? '+' : ''}
                {simulation.torqueDelta.toFixed(1)} Nm vs stock
              </div>
            </div>

            <div>
              <div className="text-[11px] uppercase tracking-wider text-zinc-500">
                Fuel Economy
              </div>
              <div className="mt-1.5 flex items-baseline gap-2 font-mono tabular-nums">
                <span className="text-2xl font-semibold text-[#09090B]">
                  {simulation.currentCombinedKmL.toFixed(1)}
                </span>
                <span className="text-xs text-zinc-500">km/L</span>
              </div>
              <div
                className={`mt-1 font-mono text-[11px] tabular-nums ${
                  simulation.combinedKmLDelta < 0
                    ? 'text-[#DC2626]'
                    : simulation.combinedKmLDelta > 0
                      ? 'text-[#16A34A]'
                      : 'text-zinc-400'
                }`}
              >
                {simulation.combinedKmLDelta > 0 ? '+' : ''}
                {simulation.combinedKmLDelta.toFixed(1)} km/L vs stock
              </div>
            </div>

            <div>
              <div className="text-[11px] uppercase tracking-wider text-zinc-500">
                0–100 km/h
              </div>
              <div className="mt-1.5 flex items-baseline gap-2 font-mono tabular-nums">
                <span className="text-2xl font-semibold text-[#09090B]">
                  {simulation.currentZeroToHundred.toFixed(2)}s
                </span>
              </div>
              <div
                className={`mt-1 font-mono text-[11px] tabular-nums ${
                  simulation.zeroToHundredDelta > 0
                    ? 'text-[#DC2626]'
                    : simulation.zeroToHundredDelta < 0
                      ? 'text-[#16A34A]'
                      : 'text-zinc-400'
                }`}
              >
                {simulation.zeroToHundredDelta > 0 ? '+' : ''}
                {simulation.zeroToHundredDelta.toFixed(2)}s vs stock
              </div>
            </div>

            <div>
              <div className="text-[11px] uppercase tracking-wider text-zinc-500">
                Est. Repair Range
              </div>
              <div className="mt-1.5 font-mono text-base font-semibold text-[#09090B] tabular-nums">
                {simulation.activeFaults.length === 0
                  ? 'PKR 0'
                  : `${formatPkr(simulation.repairMinPkr)}–${Math.round(
                      simulation.repairMaxPkr
                    ).toLocaleString('en-PK')}`}
              </div>
              <div className="mt-1 text-[11px] text-zinc-400">
                Parts + workshop labor
              </div>
            </div>
          </div>

          {simulation.activeFaults.length > 0 && (
            <div className="mt-5 border-t border-zinc-100 pt-4">
              <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                Active Fault Codes
              </div>
              <div className="mt-2.5 space-y-2">
                {simulation.activeFaults.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="truncate text-zinc-700">
                      <span className="mr-2 font-mono font-semibold text-[#DC2626]">
                        {f.obdCode}
                      </span>
                      {f.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleFault(f.id)}
                      className="shrink-0 text-xs font-medium text-zinc-400 hover:text-[#DC2626]"
                    >
                      Clear
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <DynoChart simulation={simulation} compact />
      </aside>
    </div>
  );
}
