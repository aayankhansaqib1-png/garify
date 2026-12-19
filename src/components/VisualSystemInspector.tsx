import { useMemo } from 'react';
import { AlertOctagon, CheckCircle2, Wrench } from 'lucide-react';
import type { InspectorZone, ModItem } from '../data/mods';
import {
  formatPkr,
  getCompatibleFaultsForCar,
  getCompatibleModsForCar,
  type SimulationResult,
  type ZoneStatus,
} from '../engine/physics';

interface VisualSystemInspectorProps {
  simulation: SimulationResult;
  selectedZone: InspectorZone;
  onSelectZone: (zone: InspectorZone) => void;
  activeModIds: string[];
  activeFaultIds: string[];
  onToggleMod: (mod: ModItem) => void;
  onToggleFault: (faultId: string) => void;
}

const ZONE_ORDER: InspectorZone[] = [
  'cooling',
  'intake',
  'engine',
  'ignition',
  'fuel',
  'ecu',
  'sensors',
  'exhaust',
  'brakes',
  'suspension',
];

function getArchitecturalZoneStyle(status: ZoneStatus, isSelected: boolean) {
  switch (status) {
    case 'modded':
      return {
        fill: isSelected ? 'rgba(22, 163, 74, 0.18)' : 'rgba(22, 163, 74, 0.10)',
        stroke: '#16A34A',
        text: '#15803D',
        pulse: false,
      };
    case 'faulty':
      return {
        fill: isSelected ? 'rgba(220, 38, 38, 0.18)' : 'rgba(220, 38, 38, 0.10)',
        stroke: '#DC2626',
        text: '#B91C1C',
        pulse: true,
      };
    case 'both':
      return {
        fill: isSelected ? 'rgba(220, 38, 38, 0.16)' : 'rgba(220, 38, 38, 0.08)',
        stroke: '#DC2626',
        text: '#B91C1C',
        pulse: true,
      };
    case 'stock':
    default:
      return {
        fill: isSelected ? 'rgba(24, 24, 27, 0.08)' : '#FFFFFF',
        stroke: isSelected ? '#09090B' : '#27272A',
        text: isSelected ? '#09090B' : '#52525B',
        pulse: false,
      };
  }
}

function StatusPill({ status }: { status: ZoneStatus }) {
  if (status === 'modded') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-[#16A34A]">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Modified
      </span>
    );
  }
  if (status === 'faulty') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-[#DC2626]">
        <AlertOctagon className="h-3.5 w-3.5" />
        Fault Active
      </span>
    );
  }
  if (status === 'both') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-[#DC2626]">
        <Wrench className="h-3.5 w-3.5" />
        Mod + Fault
      </span>
    );
  }
  return (
    <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">
      Stock Nominal
    </span>
  );
}

export function VisualSystemInspector({
  simulation,
  selectedZone,
  onSelectZone,
  activeModIds,
  activeFaultIds,
  onToggleMod,
  onToggleFault,
}: VisualSystemInspectorProps) {
  const activeSubsystem = simulation.subsystems[selectedZone];

  const zoneCompatibleMods = useMemo(
    () =>
      getCompatibleModsForCar(simulation.car, activeModIds).filter(
        (m) => m.inspectorZone === selectedZone
      ),
    [simulation.car, activeModIds, selectedZone]
  );

  const zoneCompatibleFaults = useMemo(
    () =>
      getCompatibleFaultsForCar(simulation.car, activeModIds).filter(
        (f) => f.inspectorZone === selectedZone
      ),
    [simulation.car, activeModIds, selectedZone]
  );

  const z = (zone: InspectorZone) =>
    getArchitecturalZoneStyle(simulation.subsystems[zone].status, selectedZone === zone);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      {/* Left/Center: Architectural Line-Art SVG Schematic */}
      <div className="studio-card p-6 lg:col-span-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Architectural Schematic
            </div>
            <h2 className="mt-1 text-base font-semibold text-[#09090B]">
              {simulation.car.name} — System Map
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Select any mechanical subsystem to inspect specifications, toggle upgrades, or simulate faults.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border border-[#27272A] bg-white" />
              Stock
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#16A34A] font-medium">
              <span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" />
              Modded
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#DC2626] font-medium">
              <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]" />
              Faulty
            </span>
          </div>
        </div>

        {/* Crisp Light-Gray Technical Blueprint Frame */}
        <div className="mt-5 overflow-hidden rounded-xl border border-zinc-200 bg-[#FAFAFA] p-3 sm:p-5">
          <svg
            viewBox="0 0 860 450"
            role="img"
            aria-label={`Architectural powertrain and chassis blueprint for ${simulation.car.name}`}
            className="h-auto w-full select-none"
          >
            <defs>
              <pattern
                id="lightBlueprintGrid"
                width="24"
                height="24"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 24 0 L 0 0 0 24"
                  fill="none"
                  stroke="#E4E4E7"
                  strokeWidth="0.8"
                />
              </pattern>
            </defs>

            {/* Fine Architectural Blueprint Grid */}
            <rect x="0" y="0" width="860" height="450" fill="url(#lightBlueprintGrid)" />

            {/* Axle & Mass Telemetry Annotations */}
            <text
              x="36"
              y="28"
              fill="#71717A"
              fontSize="10.5"
              fontFamily="JetBrains Mono"
            >
              FRONT AXLE · {simulation.currentFrontDistPct.toFixed(1)}%
            </text>
            <text
              x="668"
              y="28"
              fill="#71717A"
              fontSize="10.5"
              fontFamily="JetBrains Mono"
            >
              REAR AXLE · {simulation.currentRearDistPct.toFixed(1)}%
            </text>

            {/* Vehicle Chassis Outline (Ultra-clean thin #27272A drafting stroke) */}
            <path
              d="M 88 108 C 94 74, 150 62, 230 62 L 665 62 C 742 62, 784 78, 792 114 L 798 180 L 798 270 L 792 336 C 784 372, 742 388, 665 388 L 230 388 C 150 388, 94 376, 88 342 L 80 272 L 80 178 Z"
              fill="rgba(255, 255, 255, 0.72)"
              stroke="#27272A"
              strokeWidth="1.25"
            />
            {/* Cabin & Greenhouse Drafting Lines */}
            <path
              d="M 335 92 L 585 96 C 618 98, 635 125, 635 225 C 635 325, 618 352, 585 354 L 335 358 C 318 315, 318 135, 335 92 Z"
              fill="none"
              stroke="#A1A1AA"
              strokeWidth="1"
              strokeDasharray="5 4"
            />
            {/* Engine Bay Bulkhead */}
            <line
              x1="312"
              y1="72"
              x2="312"
              y2="378"
              stroke="#D4D4D8"
              strokeWidth="1"
            />
            <text
              x="160"
              y="420"
              fill="#71717A"
              fontSize="10.5"
              fontFamily="JetBrains Mono"
            >
              ENGINE BAY · {simulation.effectiveEngineCode}
            </text>
            <text
              x="445"
              y="420"
              fill="#71717A"
              fontSize="10.5"
              fontFamily="JetBrains Mono"
            >
              CHASSIS · CoG {simulation.currentCogMm}mm · {simulation.currentWeightKg}kg
            </text>

            {/* 1. SUSPENSION & TIRES */}
            <g
              role="button"
              tabIndex={0}
              aria-label="Inspect Tires, Wheels & Suspension"
              onClick={() => onSelectZone('suspension')}
              onKeyDown={(e) => e.key === 'Enter' && onSelectZone('suspension')}
              className={`cursor-pointer ${z('suspension').pulse ? 'svg-fault-pulse' : ''}`}
            >
              <rect
                x="150"
                y="40"
                width="96"
                height="30"
                rx="8"
                fill={z('suspension').fill}
                stroke={z('suspension').stroke}
                strokeWidth={selectedZone === 'suspension' ? 2 : 1.25}
              />
              <rect
                x="150"
                y="380"
                width="96"
                height="30"
                rx="8"
                fill={z('suspension').fill}
                stroke={z('suspension').stroke}
                strokeWidth={selectedZone === 'suspension' ? 2 : 1.25}
              />
              <rect
                x="616"
                y="40"
                width="96"
                height="30"
                rx="8"
                fill={z('suspension').fill}
                stroke={z('suspension').stroke}
                strokeWidth={selectedZone === 'suspension' ? 2 : 1.25}
              />
              <rect
                x="616"
                y="380"
                width="96"
                height="30"
                rx="8"
                fill={z('suspension').fill}
                stroke={z('suspension').stroke}
                strokeWidth={selectedZone === 'suspension' ? 2 : 1.25}
              />
              <line
                x1="664"
                y1="72"
                x2="664"
                y2="378"
                stroke={z('suspension').stroke}
                strokeWidth="2"
                strokeOpacity="0.45"
              />
              <text
                x="664"
                y="59"
                textAnchor="middle"
                fill={z('suspension').text}
                fontSize="9.5"
                fontWeight="600"
                fontFamily="JetBrains Mono"
              >
                TIRES/SUSP
              </text>
            </g>

            {/* 2. BRAKES & ABS */}
            <g
              role="button"
              tabIndex={0}
              aria-label="Inspect Braking & ABS Hydraulics"
              onClick={() => onSelectZone('brakes')}
              onKeyDown={(e) => e.key === 'Enter' && onSelectZone('brakes')}
              className={`cursor-pointer ${z('brakes').pulse ? 'svg-fault-pulse' : ''}`}
            >
              <rect
                x="176"
                y="76"
                width="44"
                height="20"
                rx="4"
                fill={z('brakes').fill}
                stroke={z('brakes').stroke}
                strokeWidth={selectedZone === 'brakes' ? 2 : 1.25}
              />
              <rect
                x="176"
                y="354"
                width="44"
                height="20"
                rx="4"
                fill={z('brakes').fill}
                stroke={z('brakes').stroke}
                strokeWidth={selectedZone === 'brakes' ? 2 : 1.25}
              />
              <rect
                x="644"
                y="76"
                width="40"
                height="18"
                rx="4"
                fill={z('brakes').fill}
                stroke={z('brakes').stroke}
                strokeWidth={selectedZone === 'brakes' ? 2 : 1.25}
              />
              <rect
                x="644"
                y="356"
                width="40"
                height="18"
                rx="4"
                fill={z('brakes').fill}
                stroke={z('brakes').stroke}
                strokeWidth={selectedZone === 'brakes' ? 2 : 1.25}
              />
              <text
                x="198"
                y="367"
                textAnchor="middle"
                fill={z('brakes').text}
                fontSize="8.5"
                fontWeight="600"
                fontFamily="JetBrains Mono"
              >
                BRAKES
              </text>
            </g>

            {/* 3. COOLING & INTERCOOLER */}
            <g
              role="button"
              tabIndex={0}
              aria-label="Inspect Cooling & Intercooler"
              onClick={() => onSelectZone('cooling')}
              onKeyDown={(e) => e.key === 'Enter' && onSelectZone('cooling')}
              className={`cursor-pointer ${z('cooling').pulse ? 'svg-fault-pulse' : ''}`}
            >
              <rect
                x="96"
                y="138"
                width="26"
                height="174"
                rx="5"
                fill={z('cooling').fill}
                stroke={z('cooling').stroke}
                strokeWidth={selectedZone === 'cooling' ? 2 : 1.25}
              />
              <line x1="104" y1="150" x2="104" y2="300" stroke={z('cooling').stroke} strokeOpacity="0.25" />
              <line x1="114" y1="150" x2="114" y2="300" stroke={z('cooling').stroke} strokeOpacity="0.25" />
              <text
                x="109"
                y="225"
                textAnchor="middle"
                fill={z('cooling').text}
                fontSize="9"
                fontWeight="600"
                fontFamily="JetBrains Mono"
                transform="rotate(-90 109 225)"
              >
                RADIATOR / IC
              </text>
            </g>

            {/* 4. AIR INTAKE */}
            <g
              role="button"
              tabIndex={0}
              aria-label="Inspect Air Intake & Induction"
              onClick={() => onSelectZone('intake')}
              onKeyDown={(e) => e.key === 'Enter' && onSelectZone('intake')}
              className={`cursor-pointer ${z('intake').pulse ? 'svg-fault-pulse' : ''}`}
            >
              <rect
                x="138"
                y="108"
                width="74"
                height="46"
                rx="6"
                fill={z('intake').fill}
                stroke={z('intake').stroke}
                strokeWidth={selectedZone === 'intake' ? 2 : 1.25}
              />
              <path
                d="M 212 132 L 244 132 L 244 168"
                fill="none"
                stroke={z('intake').stroke}
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity="0.45"
              />
              <text
                x="175"
                y="135"
                textAnchor="middle"
                fill={z('intake').text}
                fontSize="9.5"
                fontWeight="600"
                fontFamily="JetBrains Mono"
              >
                INTAKE
              </text>
            </g>

            {/* 5. ENGINE BLOCK */}
            <g
              role="button"
              tabIndex={0}
              aria-label="Inspect Engine Block & Valvetrain"
              onClick={() => onSelectZone('engine')}
              onKeyDown={(e) => e.key === 'Enter' && onSelectZone('engine')}
              className={`cursor-pointer ${z('engine').pulse ? 'svg-fault-pulse' : ''}`}
            >
              <rect
                x="146"
                y="168"
                width="136"
                height="112"
                rx="10"
                fill={z('engine').fill}
                stroke={z('engine').stroke}
                strokeWidth={selectedZone === 'engine' ? 2.2 : 1.4}
              />
              <text
                x="214"
                y="190"
                textAnchor="middle"
                fill={z('engine').text}
                fontSize="10.5"
                fontWeight="700"
                fontFamily="JetBrains Mono"
              >
                {simulation.effectiveEngineCode}
              </text>
              <text
                x="214"
                y="268"
                textAnchor="middle"
                fill={z('engine').text}
                fontSize="9"
                fontFamily="JetBrains Mono"
                opacity="0.8"
              >
                {simulation.effectiveDisplacementCc} CC BLOCK
              </text>
            </g>

            {/* 6. IGNITION SYSTEM */}
            <g
              role="button"
              tabIndex={0}
              aria-label="Inspect Ignition System"
              onClick={() => onSelectZone('ignition')}
              onKeyDown={(e) => e.key === 'Enter' && onSelectZone('ignition')}
              className={`cursor-pointer ${z('ignition').pulse ? 'svg-fault-pulse' : ''}`}
            >
              <rect
                x="162"
                y="202"
                width="104"
                height="34"
                rx="5"
                fill={z('ignition').fill}
                stroke={z('ignition').stroke}
                strokeWidth={selectedZone === 'ignition' ? 2 : 1.25}
              />
              {[176, 200, 224, 248].map((cx) => (
                <circle
                  key={cx}
                  cx={cx}
                  cy="219"
                  r="5.5"
                  fill="#FFFFFF"
                  stroke={z('ignition').stroke}
                  strokeWidth="1.25"
                />
              ))}
              <text
                x="214"
                y="249"
                textAnchor="middle"
                fill={z('ignition').text}
                fontSize="8.5"
                fontWeight="600"
                fontFamily="JetBrains Mono"
              >
                IGNITION COILS
              </text>
            </g>

            {/* 7. SENSORS */}
            <g
              role="button"
              tabIndex={0}
              aria-label="Inspect Timing & Engine Sensors"
              onClick={() => onSelectZone('sensors')}
              onKeyDown={(e) => e.key === 'Enter' && onSelectZone('sensors')}
              className={`cursor-pointer ${z('sensors').pulse ? 'svg-fault-pulse' : ''}`}
            >
              <rect
                x="146"
                y="296"
                width="82"
                height="40"
                rx="6"
                fill={z('sensors').fill}
                stroke={z('sensors').stroke}
                strokeWidth={selectedZone === 'sensors' ? 2 : 1.25}
              />
              <text
                x="187"
                y="320"
                textAnchor="middle"
                fill={z('sensors').text}
                fontSize="9"
                fontWeight="600"
                fontFamily="JetBrains Mono"
              >
                CKP SENSORS
              </text>
            </g>

            {/* 8. ECU MODULE */}
            <g
              role="button"
              tabIndex={0}
              aria-label="Inspect ECU & Engine Calibration"
              onClick={() => onSelectZone('ecu')}
              onKeyDown={(e) => e.key === 'Enter' && onSelectZone('ecu')}
              className={`cursor-pointer ${z('ecu').pulse ? 'svg-fault-pulse' : ''}`}
            >
              <rect
                x="238"
                y="296"
                width="64"
                height="48"
                rx="6"
                fill={z('ecu').fill}
                stroke={z('ecu').stroke}
                strokeWidth={selectedZone === 'ecu' ? 2 : 1.25}
              />
              <text
                x="270"
                y="324"
                textAnchor="middle"
                fill={z('ecu').text}
                fontSize="10"
                fontWeight="700"
                fontFamily="JetBrains Mono"
              >
                ECU
              </text>
            </g>

            {/* 9. EXHAUST & CATALYTIC CONVERTER */}
            <g
              role="button"
              tabIndex={0}
              aria-label="Inspect Exhaust & Catalytic Converter"
              onClick={() => onSelectZone('exhaust')}
              onKeyDown={(e) => e.key === 'Enter' && onSelectZone('exhaust')}
              className={`cursor-pointer ${z('exhaust').pulse ? 'svg-fault-pulse' : ''}`}
            >
              <path
                d="M 282 224 L 352 224 L 380 250 L 760 250"
                fill="none"
                stroke={z('exhaust').stroke}
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity="0.45"
              />
              <rect
                x="388"
                y="234"
                width="86"
                height="32"
                rx="10"
                fill={z('exhaust').fill}
                stroke={z('exhaust').stroke}
                strokeWidth={selectedZone === 'exhaust' ? 2 : 1.25}
              />
              <text
                x="431"
                y="254"
                textAnchor="middle"
                fill={z('exhaust').text}
                fontSize="9"
                fontWeight="600"
                fontFamily="JetBrains Mono"
              >
                CAT CONVERTER
              </text>
              <rect
                x="694"
                y="232"
                width="74"
                height="36"
                rx="8"
                fill={z('exhaust').fill}
                stroke={z('exhaust').stroke}
                strokeWidth={selectedZone === 'exhaust' ? 2 : 1.25}
              />
              <text
                x="731"
                y="254"
                textAnchor="middle"
                fill={z('exhaust').text}
                fontSize="9"
                fontWeight="600"
                fontFamily="JetBrains Mono"
              >
                MUFFLER
              </text>
            </g>

            {/* 10. FUEL TANK & PUMP */}
            <g
              role="button"
              tabIndex={0}
              aria-label="Inspect Fuel Delivery & Knock Control"
              onClick={() => onSelectZone('fuel')}
              onKeyDown={(e) => e.key === 'Enter' && onSelectZone('fuel')}
              className={`cursor-pointer ${z('fuel').pulse ? 'svg-fault-pulse' : ''}`}
            >
              <path
                d="M 556 174 L 328 174 L 282 186"
                fill="none"
                stroke={z('fuel').stroke}
                strokeWidth="2"
                strokeDasharray="5 4"
                strokeOpacity="0.65"
              />
              <rect
                x="556"
                y="138"
                width="98"
                height="72"
                rx="10"
                fill={z('fuel').fill}
                stroke={z('fuel').stroke}
                strokeWidth={selectedZone === 'fuel' ? 2 : 1.25}
              />
              <text
                x="605"
                y="170"
                textAnchor="middle"
                fill={z('fuel').text}
                fontSize="9.5"
                fontWeight="700"
                fontFamily="JetBrains Mono"
              >
                FUEL TANK
              </text>
              <text
                x="605"
                y="186"
                textAnchor="middle"
                fill={z('fuel').text}
                fontSize="8.5"
                fontFamily="JetBrains Mono"
                opacity="0.75"
              >
                PUMP / INJ
              </text>
            </g>
          </svg>
        </div>

        {/* Clean Subsystem Index Grid */}
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {ZONE_ORDER.map((zoneKey) => {
            const sub = simulation.subsystems[zoneKey];
            const isSelected = selectedZone === zoneKey;
            const statusText =
              sub.status === 'stock'
                ? 'Stock'
                : sub.status === 'modded'
                  ? `${sub.activeMods.length} Mod`
                  : sub.status === 'faulty'
                    ? `${sub.activeFaults.length} Fault`
                    : `${sub.activeMods.length}M / ${sub.activeFaults.length}F`;

            return (
              <button
                key={zoneKey}
                type="button"
                onClick={() => onSelectZone(zoneKey)}
                className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                  isSelected
                    ? 'border-[#18181B] bg-[#18181B] text-white'
                    : sub.status === 'faulty' || sub.status === 'both'
                      ? 'border-red-200 bg-red-50/50 text-[#09090B] hover:bg-red-50'
                      : sub.status === 'modded'
                        ? 'border-emerald-200 bg-emerald-50/50 text-[#09090B] hover:bg-emerald-50'
                        : 'border-zinc-200 bg-white text-[#09090B] hover:bg-zinc-50'
                }`}
              >
                <div className="truncate text-xs font-medium">
                  {sub.label.split(' ')[0]}
                </div>
                <div
                  className={`mt-0.5 font-mono text-[10px] ${
                    isSelected
                      ? 'text-zinc-300'
                      : sub.status === 'faulty' || sub.status === 'both'
                        ? 'text-[#DC2626]'
                        : sub.status === 'modded'
                          ? 'text-[#16A34A]'
                          : 'text-zinc-500'
                  }`}
                >
                  {statusText}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Column: Clean Component Detail Inspector */}
      <aside className="studio-card p-6 lg:col-span-4 lg:sticky lg:top-[84px]">
        <div className="border-b border-zinc-100 pb-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Component Detail
            </span>
            <StatusPill status={activeSubsystem.status} />
          </div>
          <h3 className="mt-2 text-lg font-semibold text-[#09090B]">
            {activeSubsystem.label}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-zinc-500">
            {activeSubsystem.description}
          </p>
        </div>

        {/* Compatible Upgrades with Hardware Toggle Switches */}
        <div className="mt-5">
          <h4 className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Compatible Upgrades ({zoneCompatibleMods.length})
          </h4>
          {zoneCompatibleMods.length === 0 ? (
            <p className="mt-2.5 text-xs text-zinc-400">
              No cataloged upgrades mapped to this subsystem for {simulation.car.shortName}.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-zinc-100">
              {zoneCompatibleMods.map((mod) => {
                const isInstalled = activeModIds.includes(mod.id);
                return (
                  <div
                    key={mod.id}
                    className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium text-[#09090B]">
                        {mod.name}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-zinc-500 tabular-nums">
                        {formatPkr(mod.estimatedPkr)} · {mod.octaneReq}
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isInstalled}
                      aria-label={`Toggle ${mod.name}`}
                      onClick={() => onToggleMod(mod)}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-150 ${
                        isInstalled ? 'bg-[#16A34A]' : 'bg-zinc-200 hover:bg-zinc-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform duration-150 ${
                          isInstalled ? 'translate-x-4.5' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Diagnostic Faults Mapped to This Zone */}
        <div className="mt-6 border-t border-zinc-100 pt-5">
          <h4 className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Diagnostic Faults ({zoneCompatibleFaults.length})
          </h4>
          {zoneCompatibleFaults.length === 0 ? (
            <p className="mt-2.5 text-xs text-zinc-400">
              No OBD-II faults directly mapped to this subsystem.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-zinc-100">
              {zoneCompatibleFaults.map((fault) => {
                const isFaulty = activeFaultIds.includes(fault.id);
                return (
                  <div
                    key={fault.id}
                    className="py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="font-mono text-[11px] font-semibold text-[#DC2626]">
                          {fault.obdCode} · {fault.severity}
                        </div>
                        <div className="mt-0.5 text-xs font-medium text-[#09090B]">
                          {fault.title}
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isFaulty}
                        aria-label={`Simulate ${fault.obdCode}`}
                        onClick={() => onToggleFault(fault.id)}
                        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-150 ${
                          isFaulty ? 'bg-[#DC2626]' : 'bg-zinc-200 hover:bg-zinc-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform duration-150 ${
                            isFaulty ? 'translate-x-4.5' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                    <p className="mt-1 text-[11px] text-zinc-500">
                      Primary cause: {fault.rankedCauses[0]?.cause} ({fault.rankedCauses[0]?.probabilityPct}%)
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
