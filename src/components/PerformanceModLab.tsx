import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Fuel,
  Search,
  Trash2,
} from 'lucide-react';
import { MOD_CATEGORIES, type ModCategory, type ModItem } from '../data/mods';
import {
  formatPkr,
  getCompatibleModsForCar,
  type SimulationResult,
} from '../engine/physics';
import { DynoChart } from './DynoChart';

interface PerformanceModLabProps {
  simulation: SimulationResult;
  activeModIds: string[];
  onToggleMod: (mod: ModItem) => void;
  onClearMods: () => void;
  onJumpToDiagnostics: () => void;
}

function formatModEffects(mod: ModItem): string[] {
  const parts: string[] = [];
  if (mod.swapProfile) {
    parts.push(`${mod.swapProfile.newEngineCode}`);
    parts.push(`${mod.swapProfile.newRedlineRpm.toLocaleString()} RPM`);
  } else {
    if (mod.hpPct !== 0) {
      parts.push(`${mod.hpPct > 0 ? '+' : ''}${mod.hpPct}% HP`);
    }
    if (mod.torquePct !== 0) {
      parts.push(`${mod.torquePct > 0 ? '+' : ''}${mod.torquePct}% Nm`);
    }
    if (mod.revLimitDelta) {
      parts.push(`+${mod.revLimitDelta} RPM`);
    }
  }
  if (mod.brakingGripPct !== 0) {
    parts.push(`+${mod.brakingGripPct}% Brake`);
  }
  if (mod.cogShiftMm !== 0) {
    parts.push(`${mod.cogShiftMm > 0 ? '+' : ''}${mod.cogShiftMm}mm CoG`);
  }
  if (mod.weightDeltaKg !== 0) {
    parts.push(`${mod.weightDeltaKg > 0 ? '+' : ''}${mod.weightDeltaKg}kg`);
  }
  if (mod.fuelEconomyPct !== 0) {
    parts.push(`${mod.fuelEconomyPct > 0 ? '+' : ''}${mod.fuelEconomyPct}% km/L`);
  }
  return parts;
}

export function PerformanceModLab({
  simulation,
  activeModIds,
  onToggleMod,
  onClearMods,
  onJumpToDiagnostics,
}: PerformanceModLabProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ModCategory>('All');
  const [expandedModId, setExpandedModId] = useState<string | null>(null);

  const compatibleMods = useMemo(
    () => getCompatibleModsForCar(simulation.car, activeModIds),
    [simulation.car, activeModIds]
  );

  const filteredMods = useMemo(() => {
    const q = search.trim().toLowerCase();
    return compatibleMods.filter((mod) => {
      if (selectedCategory !== 'All' && mod.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        mod.name.toLowerCase().includes(q) ||
        mod.category.toLowerCase().includes(q) ||
        mod.summary.toLowerCase().includes(q) ||
        mod.localNotes.toLowerCase().includes(q)
      );
    });
  }, [compatibleMods, selectedCategory, search]);

  const activeGroupMap = useMemo(() => {
    const map = new Map<string, ModItem>();
    for (const mod of simulation.activeMods) {
      if (mod.exclusiveGroup) {
        map.set(mod.exclusiveGroup, mod);
      }
    }
    return map;
  }, [simulation.activeMods]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      {/* Left Column: Clean Studio Modification Configurator */}
      <aside className="studio-card flex flex-col overflow-hidden lg:col-span-5 xl:col-span-4 lg:max-h-[calc(100vh-108px)] lg:sticky lg:top-[84px]">
        <div className="border-b border-zinc-100 p-6 pb-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                Configuration
              </div>
              <h2 className="mt-0.5 text-base font-semibold text-[#09090B]">
                Modification Catalog
              </h2>
            </div>
            <span className="rounded-full bg-zinc-100 px-2.5 py-1 font-mono text-xs font-medium text-zinc-700 tabular-nums">
              {simulation.activeMods.length}/{compatibleMods.length}
            </span>
          </div>

          <div className="relative mt-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search parts, K20A, KTuner, brakes..."
              className="w-full rounded-xl border border-zinc-200 bg-[#F5F5F7] py-2 pl-9 pr-3 text-xs text-[#09090B] placeholder:text-zinc-400 transition-colors focus:border-zinc-400 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Minimal Category Filter Pills */}
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {(['All', ...MOD_CATEGORIES] as const).map((cat) => {
              const active = selectedCategory === cat;
              const count =
                cat === 'All'
                  ? compatibleMods.length
                  : compatibleMods.filter((m) => m.category === cat).length;
              if (cat !== 'All' && count === 0) return null;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#18181B] text-white'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200/80'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean Selectable Mod Rows with Toggle Switches */}
        <div className="divide-y divide-zinc-100 overflow-y-auto">
          {filteredMods.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-zinc-600">No modifications match your filter.</p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('All');
                }}
                className="mt-3 rounded-full bg-[#18181B] px-4 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            filteredMods.map((mod) => {
              const isInstalled = activeModIds.includes(mod.id);
              const conflictingMod =
                !isInstalled && mod.exclusiveGroup
                  ? activeGroupMap.get(mod.exclusiveGroup)
                  : undefined;
              const isExpanded = expandedModId === mod.id;
              const effects = formatModEffects(mod);

              return (
                <div
                  key={mod.id}
                  className={`px-6 py-4 transition-colors ${
                    isInstalled ? 'bg-zinc-50/90' : 'hover:bg-zinc-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-medium text-[#09090B] leading-snug">
                          {mod.name}
                        </h3>
                      </div>

                      {/* Subtle Inline Spec & Effect Row */}
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] tabular-nums">
                        {effects.map((eff) => {
                          const isGain =
                            (eff.startsWith('+') &&
                              !eff.includes('kg') &&
                              !eff.includes('CoG')) ||
                            (eff.startsWith('-') &&
                              (eff.includes('kg') || eff.includes('CoG')));
                          const isFuelDrop =
                            eff.startsWith('-') && eff.includes('km/L');
                          return (
                            <span
                              key={eff}
                              className={
                                isGain
                                  ? 'font-medium text-[#16A34A]'
                                  : isFuelDrop
                                    ? 'text-zinc-500'
                                    : 'text-zinc-700'
                              }
                            >
                              {eff}
                            </span>
                          );
                        })}
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-zinc-500">
                        <span>{mod.category}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            mod.octaneReq !== '92 RON (Regular)'
                              ? 'font-medium text-[#09090B]'
                              : ''
                          }
                        >
                          {mod.octaneReq}
                        </span>
                      </div>
                    </div>

                    {/* Right-aligned PKR + Hardware Toggle Switch */}
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isInstalled}
                        aria-label={`${isInstalled ? 'Remove' : 'Install'} ${mod.name}`}
                        onClick={() => onToggleMod(mod)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 ${
                          isInstalled ? 'bg-[#18181B]' : 'bg-zinc-200 hover:bg-zinc-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform duration-150 ${
                            isInstalled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                      <span className="font-mono text-xs font-medium text-[#09090B] tabular-nums whitespace-nowrap">
                        {formatPkr(mod.estimatedPkr)}
                      </span>
                    </div>
                  </div>

                  {conflictingMod && (
                    <p className="mt-2 text-[11px] text-zinc-500">
                      Replaces active <span className="font-medium text-zinc-700">{conflictingMod.name}</span>
                    </p>
                  )}

                  {/* Expandable Local Notes */}
                  <div className="mt-2">
                    <button
                      type="button"
                      onClick={() => setExpandedModId(isExpanded ? null : mod.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500 transition-colors hover:text-[#09090B]"
                    >
                      <span>{isExpanded ? 'Hide notes' : 'Engineering & local notes'}</span>
                      {isExpanded ? (
                        <ChevronUp className="h-3 w-3" />
                      ) : (
                        <ChevronDown className="h-3 w-3" />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="mt-2.5 space-y-1.5 border-t border-zinc-100 pt-2.5 text-xs leading-relaxed text-zinc-600">
                        <p>{mod.summary}</p>
                        <p className="text-zinc-500">
                          <span className="font-medium text-[#09090B]">Local note: </span>
                          {mod.localNotes}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>

      {/* Right Column: Dyno Graph + Minimalist Stat Grid + Build Sheet */}
      <section className="space-y-6 lg:col-span-7 xl:col-span-8">
        {/* Clean Contextual Banners (Only when faults or octane shift occur) */}
        {(simulation.activeFaults.length > 0 || simulation.octaneUpgraded) && (
          <div className="flex flex-col gap-3 sm:flex-row">
            {simulation.activeFaults.length > 0 && (
              <div className="studio-card flex flex-1 items-center justify-between gap-3 border-red-200 bg-red-50/50 px-5 py-3.5 text-xs">
                <div className="flex items-center gap-2.5 text-[#DC2626]">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>
                    <strong className="font-semibold">
                      {simulation.activeFaults.length} simulated fault
                      {simulation.activeFaults.length > 1 ? 's' : ''} active
                    </strong>{' '}
                    — output is currently degraded.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onJumpToDiagnostics}
                  className="shrink-0 font-medium text-[#DC2626] underline underline-offset-4 hover:text-red-800 whitespace-nowrap"
                >
                  Review
                </button>
              </div>
            )}

            {simulation.octaneUpgraded && (
              <div className="studio-card flex flex-1 items-center gap-2.5 px-5 py-3.5 text-xs text-zinc-700">
                <Fuel className="h-4 w-4 shrink-0 text-[#09090B]" />
                <span>
                  Fuel requirement raised to{' '}
                  <strong className="font-semibold text-[#09090B]">
                    {simulation.requiredOctane}
                  </strong>
                  .
                </span>
              </div>
            )}
          </div>
        )}

        {/* Primary Focal Anchor: Clean Studio White Dyno Chart */}
        <DynoChart simulation={simulation} />

        {/* Minimalist Stat Blocks Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {/* 0-100 km/h */}
          <div className="studio-card p-6">
            <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              0–100 km/h
            </div>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="font-mono text-2xl font-semibold text-[#09090B] tabular-nums">
                {simulation.currentZeroToHundred.toFixed(2)}s
              </span>
              {simulation.zeroToHundredDelta !== 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums ${
                    simulation.zeroToHundredDelta < 0
                      ? 'bg-emerald-50 text-[#16A34A]'
                      : 'bg-red-50 text-[#DC2626]'
                  }`}
                >
                  {simulation.zeroToHundredDelta > 0 ? '+' : ''}
                  {simulation.zeroToHundredDelta.toFixed(2)}s
                </span>
              )}
            </div>
            <div className="mt-1.5 font-mono text-[11px] text-zinc-400 tabular-nums">
              Stock {simulation.stockZeroToHundred.toFixed(1)}s
            </div>
          </div>

          {/* 100-0 km/h Braking */}
          <div className="studio-card p-6">
            <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              100–0 km/h Braking
            </div>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="font-mono text-2xl font-semibold text-[#09090B] tabular-nums">
                {simulation.currentBraking100To0.toFixed(1)}m
              </span>
              {simulation.brakingDelta !== 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums ${
                    simulation.brakingDelta < 0
                      ? 'bg-emerald-50 text-[#16A34A]'
                      : 'bg-red-50 text-[#DC2626]'
                  }`}
                >
                  {simulation.brakingDelta > 0 ? '+' : ''}
                  {simulation.brakingDelta.toFixed(1)}m
                </span>
              )}
            </div>
            <div className="mt-1.5 font-mono text-[11px] text-zinc-400 tabular-nums">
              Stock {simulation.stockBraking100To0.toFixed(1)}m
            </div>
          </div>

          {/* Power-to-Weight */}
          <div className="studio-card p-6">
            <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Power / Weight
            </div>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="font-mono text-2xl font-semibold text-[#09090B] tabular-nums">
                {simulation.currentPowerToWeight.toFixed(1)}
              </span>
              <span className="text-xs text-zinc-500">HP/t</span>
              {simulation.powerToWeightDelta !== 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums ${
                    simulation.powerToWeightDelta > 0
                      ? 'bg-emerald-50 text-[#16A34A]'
                      : 'bg-red-50 text-[#DC2626]'
                  }`}
                >
                  {simulation.powerToWeightDelta > 0 ? '+' : ''}
                  {simulation.powerToWeightDelta.toFixed(1)}
                </span>
              )}
            </div>
            <div className="mt-1.5 font-mono text-[11px] text-zinc-400 tabular-nums">
              Stock {simulation.stockPowerToWeight.toFixed(1)} HP/t
            </div>
          </div>

          {/* Fuel Economy */}
          <div className="studio-card p-6">
            <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Fuel Economy
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-[#09090B] tabular-nums">
                {simulation.currentCombinedKmL.toFixed(1)}
              </span>
              <span className="text-xs text-zinc-500">km/L</span>
              {simulation.combinedKmLDelta !== 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums ${
                    simulation.combinedKmLDelta > 0
                      ? 'bg-emerald-50 text-[#16A34A]'
                      : 'bg-zinc-100 text-zinc-700'
                  }`}
                >
                  {simulation.combinedKmLDelta > 0 ? '+' : ''}
                  {simulation.combinedKmLDelta.toFixed(1)}
                </span>
              )}
            </div>
            <div className="mt-1.5 font-mono text-[11px] text-zinc-400 tabular-nums">
              City {simulation.currentCityKmL.toFixed(1)} · Hwy{' '}
              {simulation.currentHighwayKmL.toFixed(1)} km/L
            </div>
          </div>

          {/* Mass & CoG Geometry */}
          <div className="studio-card p-6">
            <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Mass &amp; Center of Gravity
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-[#09090B] tabular-nums">
                {simulation.currentWeightKg.toLocaleString()}
              </span>
              <span className="text-xs text-zinc-500">kg</span>
              {simulation.cogDeltaMm !== 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums ${
                    simulation.cogDeltaMm < 0
                      ? 'bg-emerald-50 text-[#16A34A]'
                      : 'bg-zinc-100 text-zinc-700'
                  }`}
                >
                  {simulation.cogDeltaMm > 0 ? '+' : ''}
                  {simulation.cogDeltaMm}mm
                </span>
              )}
            </div>
            <div className="mt-1.5 font-mono text-[11px] text-zinc-400 tabular-nums">
              CoG {simulation.currentCogMm}mm · F/R{' '}
              {simulation.currentFrontDistPct.toFixed(0)}/
              {simulation.currentRearDistPct.toFixed(0)}%
            </div>
          </div>

          {/* Total Build Cost PKR */}
          <div className="studio-card p-6">
            <div className="flex items-center justify-between">
              <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                Build Estimate
              </div>
              {simulation.activeMods.length > 0 && (
                <button
                  type="button"
                  onClick={onClearMods}
                  className="text-[11px] font-medium text-zinc-400 transition-colors hover:text-[#DC2626]"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold text-[#09090B] tabular-nums">
              {formatPkr(simulation.totalModsCostPkr)}
            </div>
            <div className="mt-1.5 text-[11px] text-zinc-400">
              {simulation.activeMods.length} active part
              {simulation.activeMods.length === 1 ? '' : 's'} · {simulation.requiredOctane}
            </div>
          </div>
        </div>

        {/* Installed Parts Manifest or Vehicle Engineering Note */}
        {simulation.activeMods.length > 0 ? (
          <div className="studio-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-4">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Selected Specification
                </div>
                <h3 className="mt-0.5 text-sm font-semibold text-[#09090B]">
                  Installed Build Sheet ({simulation.activeMods.length})
                </h3>
              </div>
              <span className="rounded-full bg-zinc-100 px-3 py-1 font-mono text-xs font-semibold text-[#09090B] tabular-nums">
                {formatPkr(simulation.totalModsCostPkr)}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-100 text-[11px] uppercase tracking-wider text-zinc-500">
                  <tr>
                    <th className="px-6 py-3 font-medium">Component</th>
                    <th className="px-6 py-3 font-medium">Category</th>
                    <th className="px-6 py-3 font-medium">Fuel</th>
                    <th className="px-6 py-3 text-right font-medium">Est. Price</th>
                    <th className="px-6 py-3 text-right font-medium">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {simulation.activeMods.map((mod) => (
                    <tr key={mod.id} className="transition-colors hover:bg-zinc-50">
                      <td className="px-6 py-3.5 font-medium text-[#09090B]">
                        {mod.name}
                      </td>
                      <td className="px-6 py-3.5 text-zinc-500">{mod.category}</td>
                      <td className="px-6 py-3.5 text-zinc-600">{mod.octaneReq}</td>
                      <td className="px-6 py-3.5 text-right font-mono font-medium text-[#09090B] tabular-nums">
                        {formatPkr(mod.estimatedPkr)}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => onToggleMod(mod)}
                          aria-label={`Remove ${mod.name}`}
                          className="inline-flex items-center justify-center rounded-full p-1.5 text-zinc-400 transition-colors hover:bg-red-50 hover:text-[#DC2626]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="studio-card px-6 py-5 text-xs leading-relaxed text-zinc-600">
            <span className="font-semibold text-[#09090B]">
              {simulation.car.name} Chassis Brief:{' '}
            </span>
            {simulation.car.localMarketNote}
          </div>
        )}
      </section>
    </div>
  );
}
