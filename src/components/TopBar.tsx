import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, RotateCcw, Search } from 'lucide-react';
import { CARS, type CarSpec } from '../data/cars';
import type { SimulationResult } from '../engine/physics';

export type WorkspaceTab = 'mod-lab' | 'diagnostics' | 'inspector';

interface TopBarProps {
  selectedCar: CarSpec;
  onSelectCar: (car: CarSpec) => void;
  activeTab: WorkspaceTab;
  onChangeTab: (tab: WorkspaceTab) => void;
  simulation: SimulationResult;
  onResetAll: () => void;
}

export function TopBar({
  selectedCar,
  onSelectCar,
  activeTab,
  onChangeTab,
  simulation,
  onResetAll,
}: TopBarProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 30);
    } else {
      setQuery('');
    }
  }, [open]);

  const filteredCars = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CARS;
    return CARS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.engineCode.toLowerCase().includes(q) ||
        c.chassisCode.toLowerCase().includes(q) ||
        c.make.toLowerCase().includes(q)
    );
  }, [query]);

  const hasChanges =
    simulation.activeMods.length > 0 || simulation.activeFaults.length > 0;
  const hpDelta = Math.round(simulation.hpDelta);
  const hasFaults = simulation.activeFaults.length > 0;

  return (
    <header className="sticky top-0 z-40 studio-glass border-b border-zinc-200/80">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:flex-nowrap lg:gap-8">
        {/* Left Zone: Brand + Searchable Car Selector Dropdown */}
        <div className="flex min-w-0 items-center gap-4">
          <span className="text-sm font-semibold tracking-tight text-[#09090B] whitespace-nowrap shrink-0">
            AutoLab PK
          </span>

          <span className="h-4 w-px bg-zinc-200 hidden sm:inline-block" aria-hidden="true" />

          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setOpen((prev) => !prev)}
              aria-expanded={open}
              aria-haspopup="listbox"
              className="flex items-center gap-2.5 rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-left transition-colors hover:border-zinc-300 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
            >
              <span className="max-w-[170px] sm:max-w-[220px] truncate text-xs font-semibold text-[#09090B]">
                {selectedCar.name}
              </span>
              <span className="hidden md:inline-block font-mono text-[11px] text-zinc-500 tabular-nums">
                {simulation.effectiveEngineCode}
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform duration-150 ${
                  open ? 'rotate-180 text-zinc-900' : ''
                }`}
              />
            </button>

            {open && (
              <div className="studio-glass absolute left-0 top-[calc(100%+8px)] z-50 w-80 sm:w-96 overflow-hidden rounded-2xl border border-zinc-200/90 bg-white/95 shadow-lg shadow-black/[0.06]">
                <div className="border-b border-zinc-200/80 p-3">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                    <input
                      ref={inputRef}
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search car or engine code (L15B7, 2ZR-FE)..."
                      className="w-full rounded-xl border border-zinc-200 bg-[#F5F5F7] py-2 pl-8 pr-3 text-xs text-[#09090B] placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <ul
                  role="listbox"
                  aria-label="Select Pakistani vehicle"
                  className="max-h-80 overflow-y-auto divide-y divide-zinc-100"
                >
                  {filteredCars.length === 0 ? (
                    <li className="px-4 py-6 text-center text-xs text-zinc-500">
                      No matching vehicle found for &ldquo;{query}&rdquo;
                    </li>
                  ) : (
                    filteredCars.map((car) => {
                      const isSelected = car.id === selectedCar.id;
                      return (
                        <li key={car.id}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                              onSelectCar(car);
                              setOpen(false);
                            }}
                            className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
                              isSelected
                                ? 'bg-zinc-100/80 text-[#09090B]'
                                : 'text-zinc-800 hover:bg-zinc-50'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-xs font-semibold text-[#09090B]">
                                {car.name}
                              </div>
                              <div className="mt-0.5 font-mono text-[11px] text-zinc-500 tabular-nums">
                                {car.engineCode} · {car.stockHp} HP · {car.stockTorqueNm} Nm · {car.curbWeightKg} kg
                              </div>
                            </div>
                            {isSelected && (
                              <Check className="h-4 w-4 shrink-0 text-[#18181B]" />
                            )}
                          </button>
                        </li>
                      );
                    })
                  )}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Center Zone: Segmented Pill Tab Switcher */}
        <nav
          role="tablist"
          aria-label="AutoLab PK Workspaces"
          className="order-3 flex w-full items-center justify-center sm:w-auto lg:order-2"
        >
          <div className="inline-flex w-full sm:w-auto items-center rounded-full bg-zinc-200/70 p-1">
            {(
              [
                {
                  id: 'mod-lab',
                  label: 'Mod Lab',
                  count: simulation.activeMods.length,
                  tone: 'emerald',
                },
                {
                  id: 'diagnostics',
                  label: 'Diagnostics',
                  count: simulation.activeFaults.length,
                  tone: 'red',
                },
                {
                  id: 'inspector',
                  label: 'System Map',
                  count: 0,
                  tone: 'neutral',
                },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChangeTab(tab.id)}
                  className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium whitespace-nowrap transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 ${
                    active
                      ? 'bg-[#18181B] text-white shadow-xs'
                      : 'text-zinc-600 hover:text-[#09090B]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.count > 0 && (
                    <span
                      className={`font-mono text-[10px] tabular-nums ${
                        active
                          ? tab.tone === 'red'
                            ? 'text-red-300'
                            : 'text-emerald-300'
                          : tab.tone === 'red'
                            ? 'text-[#DC2626]'
                            : 'text-[#16A34A]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Right Zone: Compact Stock vs. Modified Summary Pill + Reset */}
        <div className="order-2 flex items-center gap-2 shrink-0 lg:order-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 font-mono text-xs tabular-nums">
            <span className="text-zinc-400">
              {Math.round(simulation.stockPeakHp)}
            </span>
            <span className="text-zinc-300">→</span>
            <span
              className={`font-semibold ${
                hasFaults && simulation.hpDelta < 0
                  ? 'text-[#DC2626]'
                  : 'text-[#09090B]'
              }`}
            >
              {Math.round(simulation.currentPeakHp)} HP
            </span>
            {hpDelta !== 0 && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                  hpDelta > 0
                    ? 'bg-emerald-50 text-[#16A34A]'
                    : 'bg-red-50 text-[#DC2626]'
                }`}
              >
                {hpDelta > 0 ? `+${hpDelta}` : hpDelta}
              </span>
            )}
          </div>

          {hasChanges && (
            <button
              type="button"
              onClick={onResetAll}
              title="Reset build and faults to stock"
              aria-label="Reset build and faults to stock"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-500 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-[#09090B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
