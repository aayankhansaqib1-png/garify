import { useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DynoDataPoint, SimulationResult } from '../engine/physics';

interface DynoChartProps {
  simulation: SimulationResult;
  compact?: boolean;
}

type CurveView = 'both' | 'hp' | 'torque';

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    dataKey: string;
    value: number | null;
    payload: DynoDataPoint;
  }>;
  label?: number;
}

function DynoTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;

  const hpDiff =
    point.currentHp !== null && point.stockHp !== null
      ? Math.round((point.currentHp - point.stockHp) * 10) / 10
      : null;
  const tqDiff =
    point.currentTorque !== null && point.stockTorque !== null
      ? Math.round((point.currentTorque - point.stockTorque) * 10) / 10
      : null;

  return (
    <div className="studio-glass rounded-xl border border-zinc-200/90 px-3.5 py-2.5 shadow-lg shadow-black/[0.06] font-mono text-xs tabular-nums">
      <div className="mb-2 border-b border-zinc-200/80 pb-1.5 text-[11px] font-semibold text-zinc-500">
        {label?.toLocaleString()} RPM
      </div>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-5">
          <span className="text-zinc-500">Power</span>
          <div className="text-right">
            <span className="text-zinc-400">
              {point.stockHp !== null ? `${point.stockHp.toFixed(1)}` : '—'}
            </span>
            <span className="mx-1.5 text-zinc-300">→</span>
            <span className="font-semibold text-[#09090B]">
              {point.currentHp !== null ? `${point.currentHp.toFixed(1)} HP` : '—'}
            </span>
            {hpDiff !== null && hpDiff !== 0 && (
              <span
                className={`ml-1.5 text-[11px] font-medium ${
                  hpDiff > 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'
                }`}
              >
                {hpDiff > 0 ? `+${hpDiff.toFixed(1)}` : hpDiff.toFixed(1)}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between gap-5">
          <span className="text-zinc-500">Torque</span>
          <div className="text-right">
            <span className="text-zinc-400">
              {point.stockTorque !== null ? `${point.stockTorque.toFixed(1)}` : '—'}
            </span>
            <span className="mx-1.5 text-zinc-300">→</span>
            <span className="font-semibold text-zinc-700">
              {point.currentTorque !== null
                ? `${point.currentTorque.toFixed(1)} Nm`
                : '—'}
            </span>
            {tqDiff !== null && tqDiff !== 0 && (
              <span
                className={`ml-1.5 text-[11px] font-medium ${
                  tqDiff > 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'
                }`}
              >
                {tqDiff > 0 ? `+${tqDiff.toFixed(1)}` : tqDiff.toFixed(1)}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function DynoChart({ simulation, compact = false }: DynoChartProps) {
  const [curveView, setCurveView] = useState<CurveView>('both');
  const [showStock, setShowStock] = useState(true);

  const showHp = curveView === 'both' || curveView === 'hp';
  const showTorque = curveView === 'both' || curveView === 'torque';

  const faultDragging =
    simulation.activeFaults.length > 0 &&
    (simulation.hpDelta < 0 || simulation.torqueDelta < 0);

  const currentHpColor = faultDragging ? '#DC2626' : '#09090B';
  const currentTorqueColor = faultDragging ? '#EF4444' : '#52525B';

  const maxHpVal = Math.max(simulation.stockPeakHp, simulation.currentPeakHp);
  const maxTqVal = Math.max(simulation.stockPeakTorque, simulation.currentPeakTorque);
  const hpDomainMax = Math.ceil((maxHpVal * 1.15) / 10) * 10;
  const tqDomainMax = Math.ceil((maxTqVal * 1.15) / 10) * 10;

  return (
    <div className="studio-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Dynamometer Output
          </div>
          <h2 className="mt-1 text-base font-semibold text-[#09090B]">
            {simulation.effectiveEngineConfig}
          </h2>
          <p className="mt-0.5 font-mono text-xs text-zinc-500 tabular-nums">
            Redline {simulation.effectiveRedlineRpm.toLocaleString()} RPM · {simulation.effectiveEngineCode}
          </p>
        </div>

        {/* Minimalist Chart Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-full bg-zinc-100 p-0.5 text-xs">
            {(
              [
                { id: 'both', label: 'HP + Nm' },
                { id: 'hp', label: 'HP' },
                { id: 'torque', label: 'Torque' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setCurveView(opt.id)}
                className={`rounded-full px-3 py-1 font-medium whitespace-nowrap transition-colors ${
                  curveView === opt.id
                    ? 'bg-[#18181B] text-white'
                    : 'text-zinc-600 hover:text-[#09090B]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowStock((prev) => !prev)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              showStock
                ? 'bg-zinc-100 text-[#09090B]'
                : 'bg-zinc-50 text-zinc-400 hover:text-zinc-700'
            }`}
          >
            Stock {showStock ? 'On' : 'Off'}
          </button>
        </div>
      </div>

      {/* Minimalist Peak Strip */}
      <div className="mt-6 grid grid-cols-2 gap-6 border-y border-zinc-100 py-4 sm:grid-cols-4">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-zinc-500">
            Peak Power
          </div>
          <div className="mt-1 flex items-baseline gap-2 font-mono tabular-nums">
            <span className="text-2xl font-semibold text-[#09090B]">
              {simulation.currentPeakHp.toFixed(1)}
            </span>
            <span className="text-xs text-zinc-500">HP</span>
            {simulation.hpDelta !== 0 && (
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                  simulation.hpDelta > 0
                    ? 'bg-emerald-50 text-[#16A34A]'
                    : 'bg-red-50 text-[#DC2626]'
                }`}
              >
                {simulation.hpDelta > 0 ? '+' : ''}
                {simulation.hpDelta.toFixed(1)}
              </span>
            )}
          </div>
        </div>

        <div>
          <div className="text-[11px] uppercase tracking-wider text-zinc-500">
            Peak Torque
          </div>
          <div className="mt-1 flex items-baseline gap-2 font-mono tabular-nums">
            <span className="text-2xl font-semibold text-[#09090B]">
              {simulation.currentPeakTorque.toFixed(1)}
            </span>
            <span className="text-xs text-zinc-500">Nm</span>
            {simulation.torqueDelta !== 0 && (
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                  simulation.torqueDelta > 0
                    ? 'bg-emerald-50 text-[#16A34A]'
                    : 'bg-red-50 text-[#DC2626]'
                }`}
              >
                {simulation.torqueDelta > 0 ? '+' : ''}
                {simulation.torqueDelta.toFixed(1)}
              </span>
            )}
          </div>
        </div>

        <div>
          <div className="text-[11px] uppercase tracking-wider text-zinc-500">
            Peak HP RPM
          </div>
          <div className="mt-1 flex items-baseline gap-1.5 font-mono tabular-nums">
            <span className="text-xl font-semibold text-[#09090B]">
              {simulation.currentPeakHpRpm.toLocaleString()}
            </span>
            <span className="text-xs text-zinc-500">rpm</span>
          </div>
        </div>

        <div>
          <div className="text-[11px] uppercase tracking-wider text-zinc-500">
            Peak Torque RPM
          </div>
          <div className="mt-1 flex items-baseline gap-1.5 font-mono tabular-nums">
            <span className="text-xl font-semibold text-[#09090B]">
              {simulation.currentPeakTorqueRpm.toLocaleString()}
            </span>
            <span className="text-xs text-zinc-500">rpm</span>
          </div>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className={`mt-5 w-full ${compact ? 'h-60' : 'h-72 sm:h-[320px]'}`}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={simulation.dynoPoints}
            margin={{ top: 8, right: 8, left: -8, bottom: 0 }}
          >
            <CartesianGrid
              stroke="#E4E4E7"
              strokeDasharray="4 4"
              vertical={false}
            />
            <XAxis
              dataKey="rpm"
              axisLine={{ stroke: '#E4E4E7' }}
              tickLine={false}
              tick={{ fill: '#71717A', fontSize: 11, fontFamily: 'JetBrains Mono' }}
              tickFormatter={(v: number) => `${(v / 1000).toFixed(1)}k`}
              minTickGap={26}
            />
            {showHp && (
              <YAxis
                yAxisId="hp"
                orientation="left"
                axisLine={false}
                tickLine={false}
                domain={[0, hpDomainMax]}
                tick={{ fill: '#71717A', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                width={42}
              />
            )}
            {showTorque && (
              <YAxis
                yAxisId="torque"
                orientation="right"
                axisLine={false}
                tickLine={false}
                domain={[0, tqDomainMax]}
                tick={{ fill: '#A1A1AA', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                width={42}
              />
            )}
            <Tooltip
              content={<DynoTooltip />}
              cursor={{ stroke: '#D4D4D8', strokeWidth: 1 }}
            />

            {showStock && showHp && (
              <Line
                yAxisId="hp"
                type="monotone"
                dataKey="stockHp"
                name="Stock HP"
                stroke="#A1A1AA"
                strokeWidth={1.5}
                strokeDasharray="5 5"
                dot={false}
                activeDot={{ r: 3.5, fill: '#A1A1AA', stroke: '#FFFFFF', strokeWidth: 1.5 }}
                isAnimationActive={false}
              />
            )}
            {showStock && showTorque && (
              <Line
                yAxisId="torque"
                type="monotone"
                dataKey="stockTorque"
                name="Stock Torque"
                stroke="#D4D4D8"
                strokeWidth={1.5}
                strokeDasharray="3 4"
                dot={false}
                activeDot={{ r: 3.5, fill: '#D4D4D8', stroke: '#FFFFFF', strokeWidth: 1.5 }}
                isAnimationActive={false}
              />
            )}
            {showHp && (
              <Line
                yAxisId="hp"
                type="monotone"
                dataKey="currentHp"
                name="Current HP"
                stroke={currentHpColor}
                strokeWidth={2.4}
                dot={false}
                activeDot={{ r: 4.5, fill: currentHpColor, stroke: '#FFFFFF', strokeWidth: 2 }}
                isAnimationActive={false}
              />
            )}
            {showTorque && (
              <Line
                yAxisId="torque"
                type="monotone"
                dataKey="currentTorque"
                name="Current Torque"
                stroke={currentTorqueColor}
                strokeWidth={1.9}
                strokeOpacity={0.85}
                dot={false}
                activeDot={{ r: 4, fill: currentTorqueColor, stroke: '#FFFFFF', strokeWidth: 2 }}
                isAnimationActive={false}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Minimalist Legend Footer */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 text-xs text-zinc-500">
        <div className="flex flex-wrap items-center gap-5">
          {showHp && (
            <span className="inline-flex items-center gap-2">
              <span
                className="h-0.5 w-4 rounded-full"
                style={{ backgroundColor: currentHpColor }}
              />
              <span className="text-[#09090B] font-medium">
                {faultDragging ? 'Degraded HP' : 'Current HP'}
              </span>
            </span>
          )}
          {showTorque && (
            <span className="inline-flex items-center gap-2">
              <span
                className="h-0.5 w-4 rounded-full"
                style={{ backgroundColor: currentTorqueColor }}
              />
              <span>Current Torque (Nm)</span>
            </span>
          )}
          {showStock && (
            <span className="inline-flex items-center gap-2">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-zinc-400" />
              <span>Stock Baseline</span>
            </span>
          )}
        </div>
        <span className="font-mono text-[11px] text-zinc-400">
          HP = (Nm × RPM) / 7127
        </span>
      </div>
    </div>
  );
}
