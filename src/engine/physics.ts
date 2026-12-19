import type { CarSpec, TorquePoint } from '../data/cars';
import { DIAGNOSTIC_FAULTS, type DiagnosticFault } from '../data/diagnostics';
import {
  MODS,
  type InspectorZone,
  type ModItem,
  type OctaneRequirement,
  type RpmBand,
} from '../data/mods';

export interface DynoDataPoint {
  rpm: number;
  stockHp: number | null;
  stockTorque: number | null;
  currentHp: number | null;
  currentTorque: number | null;
}

export type ZoneStatus = 'stock' | 'modded' | 'faulty' | 'both';

export interface SubsystemInspectionState {
  zone: InspectorZone;
  label: string;
  description: string;
  status: ZoneStatus;
  activeMods: ModItem[];
  activeFaults: DiagnosticFault[];
}

export interface SimulationResult {
  car: CarSpec;
  activeMods: ModItem[];
  activeFaults: DiagnosticFault[];
  effectiveEngineCode: string;
  effectiveEngineConfig: string;
  effectiveDisplacementCc: number;
  effectiveRedlineRpm: number;
  isSwapped: boolean;
  dynoPoints: DynoDataPoint[];

  // Peak power & torque
  stockPeakHp: number;
  stockPeakHpRpm: number;
  currentPeakHp: number;
  currentPeakHpRpm: number;
  hpDelta: number;
  hpDeltaPct: number;

  stockPeakTorque: number;
  stockPeakTorqueRpm: number;
  currentPeakTorque: number;
  currentPeakTorqueRpm: number;
  torqueDelta: number;
  torqueDeltaPct: number;

  // Power-to-weight (HP / metric ton)
  stockPowerToWeight: number;
  currentPowerToWeight: number;
  powerToWeightDelta: number;

  // Acceleration & Braking
  stockZeroToHundred: number;
  currentZeroToHundred: number;
  zeroToHundredDelta: number;

  stockBraking100To0: number;
  currentBraking100To0: number;
  brakingDelta: number;

  // Fuel economy
  stockCityKmL: number;
  currentCityKmL: number;
  stockHighwayKmL: number;
  currentHighwayKmL: number;
  stockCombinedKmL: number;
  currentCombinedKmL: number;
  combinedKmLDelta: number;

  // Mass & Chassis Geometry
  stockWeightKg: number;
  currentWeightKg: number;
  weightDeltaKg: number;
  stockFrontDistPct: number;
  currentFrontDistPct: number;
  currentRearDistPct: number;
  frontDistDeltaPct: number;
  stockCogMm: number;
  currentCogMm: number;
  cogDeltaMm: number;

  // Cost & Octane
  totalModsCostPkr: number;
  repairMinPkr: number;
  repairMaxPkr: number;
  requiredOctane: OctaneRequirement;
  octaneUpgraded: boolean;

  // Visual Inspector Map
  subsystems: Record<InspectorZone, SubsystemInspectionState>;
}

const HP_DIVISOR = 7127;

export const ZONE_METADATA: Record<
  InspectorZone,
  { label: string; description: string }
> = {
  intake: {
    label: 'Air Intake & Induction',
    description:
      'Airbox, filter element, MAF/MAP sensors, throttle body, and charge piping governing engine breathing.',
  },
  cooling: {
    label: 'Cooling & Intercooler',
    description:
      'Radiator core, thermostat valve, electric fan assembly, and charge-air intercooling under Pakistani summer heat.',
  },
  engine: {
    label: 'Engine Block & Valvetrain',
    description:
      'Core internal combustion assembly, pistons, cams, VTEC/VVT-i actuators, and complete engine swap platforms.',
  },
  ignition: {
    label: 'Ignition System',
    description:
      'Coil-on-Plug packs and iridium spark plugs responsible for clean, timed combustion across every cylinder.',
  },
  fuel: {
    label: 'Fuel Delivery & Knock Control',
    description:
      'In-tank fuel pump, strainer, rail, injectors, and knock control mapping tuned for local RON fuel quality.',
  },
  ecu: {
    label: 'ECU & Engine Calibration',
    description:
      'Engine Control Unit controlling ignition advance, air/fuel targets, throttle response, rev limit, and boost pressure.',
  },
  sensors: {
    label: 'Timing & Engine Sensors',
    description:
      'Crankshaft position (CKP), camshaft position (CMP), and oxygen sensors providing closed-loop telemetry to the ECU.',
  },
  exhaust: {
    label: 'Exhaust & Catalytic Converter',
    description:
      'Exhaust manifold/headers, catalytic converter monolith, resonator, and rear muffler managing backpressure.',
  },
  brakes: {
    label: 'Braking & ABS Hydraulics',
    description:
      'Vented front rotors, brake pads, steel-braided lines, DOT 4 fluid, and ABS wheel speed sensors.',
  },
  suspension: {
    label: 'Tires, Wheels & Suspension',
    description:
      'Springs/coilovers, dampers, alloy wheels, and UHP tire contact patches defining CoG height and mechanical grip.',
  },
};

export function torqueToHp(torqueNm: number, rpm: number): number {
  return (torqueNm * rpm) / HP_DIVISOR;
}

export function interpolateTorque(curve: TorquePoint[], rpm: number): number {
  if (curve.length === 0) return 0;
  if (rpm <= curve[0].rpm) return curve[0].torqueNm;
  const last = curve[curve.length - 1];
  if (rpm >= last.rpm) {
    // Gentle drop-off if extended past stock redline via ECU rev-limit increase
    const overRpm = rpm - last.rpm;
    const dropFactor = Math.max(0.74, 1 - (overRpm / 1000) * 0.14);
    return last.torqueNm * dropFactor;
  }

  for (let i = 0; i < curve.length - 1; i++) {
    const p0 = curve[i];
    const p1 = curve[i + 1];
    if (rpm >= p0.rpm && rpm <= p1.rpm) {
      const t = (rpm - p0.rpm) / (p1.rpm - p0.rpm);
      return p0.torqueNm + t * (p1.torqueNm - p0.torqueNm);
    }
  }

  return last.torqueNm;
}

function getBandWeight(band: RpmBand, rpm: number, redline: number): number {
  const ratio = Math.min(1, Math.max(0, (rpm - 1000) / (redline - 1000)));
  switch (band) {
    case 'low':
      // Strongest between 1000–3500 RPM
      return 1.2 - ratio * 0.65;
    case 'mid': {
      // Bell curve centered around ~55% of rev range
      const dist = Math.abs(ratio - 0.55);
      return Math.max(0.45, 1.22 - dist * 1.15);
    }
    case 'high':
      // Builds strongly from 50% RPM to redline
      return 0.35 + Math.pow(ratio, 1.35) * 0.95;
    case 'full':
    default:
      return 1.0;
  }
}

export function getCompatibleModsForCar(car: CarSpec, activeModIds: string[] = []): ModItem[] {
  const activeSwap = MODS.find(
    (m) => activeModIds.includes(m.id) && m.swapProfile !== undefined
  );
  const effectiveAspiration = activeSwap?.swapProfile?.aspiration ?? car.aspiration;

  return MODS.filter((mod) => {
    const carMatches =
      mod.compatibleCars === 'all' || mod.compatibleCars.includes(car.id);
    if (!carMatches) return false;
    if (mod.turboOnly && effectiveAspiration !== 'Turbo') return false;
    if (mod.naOnly && effectiveAspiration !== 'NA') return false;
    return true;
  });
}

export function getCompatibleFaultsForCar(
  car: CarSpec,
  activeModIds: string[] = []
): DiagnosticFault[] {
  const activeSwap = MODS.find(
    (m) => activeModIds.includes(m.id) && m.swapProfile !== undefined
  );
  const effectiveAspiration = activeSwap?.swapProfile?.aspiration ?? car.aspiration;

  return DIAGNOSTIC_FAULTS.filter((fault) => {
    if (fault.turboOnly && effectiveAspiration !== 'Turbo') return false;
    return true;
  });
}

const OCTANE_RANK: Record<OctaneRequirement, number> = {
  '92 RON (Regular)': 1,
  '95 RON (Hi-Octane)': 2,
  '97+ RON (Hi-Octane / Additive)': 3,
};

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function simulatePerformance(
  car: CarSpec,
  activeModIds: string[],
  activeFaultIds: string[]
): SimulationResult {
  const activeMods = MODS.filter(
    (m) =>
      activeModIds.includes(m.id) &&
      (m.compatibleCars === 'all' || m.compatibleCars.includes(car.id))
  );
  const activeSwap = activeMods.find((m) => m.swapProfile !== undefined);
  const effectiveAspiration = activeSwap?.swapProfile?.aspiration ?? car.aspiration;

  const activeFaults = DIAGNOSTIC_FAULTS.filter(
    (f) =>
      activeFaultIds.includes(f.id) &&
      (!f.turboOnly || effectiveAspiration === 'Turbo')
  );

  // Determine base curve for current build (either stock or swapped engine)
  const baseCurrentCurve = activeSwap?.swapProfile
    ? activeSwap.swapProfile.newTorqueCurve
    : car.torqueCurve;

  const baseCurrentRedline = activeSwap?.swapProfile
    ? activeSwap.swapProfile.newRedlineRpm
    : car.redlineRpm;

  const revLimitBonus = activeMods.reduce(
    (sum, mod) => sum + (mod.revLimitDelta ?? 0),
    0
  );
  const effectiveRedlineRpm = Math.min(9000, baseCurrentRedline + revLimitBonus);

  // Build unified RPM grid (every 250 RPM from 1000 to max redline)
  const maxRpm = Math.max(car.redlineRpm, effectiveRedlineRpm);
  const rpmGrid: number[] = [];
  for (let rpm = 1000; rpm <= maxRpm; rpm += 250) {
    rpmGrid.push(rpm);
  }
  if (rpmGrid[rpmGrid.length - 1] !== maxRpm) {
    rpmGrid.push(maxRpm);
  }

  let stockPeakHp = 0;
  let stockPeakHpRpm = car.stockHpRpm;
  let stockPeakTorque = 0;
  let stockPeakTorqueRpm = car.stockTorqueRpm;

  let currentPeakHp = 0;
  let currentPeakHpRpm = car.stockHpRpm;
  let currentPeakTorque = 0;
  let currentPeakTorqueRpm = car.stockTorqueRpm;

  let stockPowerSum = 0;
  let stockPowerCount = 0;
  let currentPowerSum = 0;
  let currentPowerCount = 0;

  const dynoPoints: DynoDataPoint[] = rpmGrid.map((rpm) => {
    // Stock point
    let stockTorque: number | null = null;
    let stockHp: number | null = null;
    if (rpm <= car.redlineRpm) {
      const sT = interpolateTorque(car.torqueCurve, rpm);
      const sH = torqueToHp(sT, rpm);
      stockTorque = round1(sT);
      stockHp = round1(sH);

      if (sH > stockPeakHp) {
        stockPeakHp = sH;
        stockPeakHpRpm = rpm;
      }
      if (sT > stockPeakTorque) {
        stockPeakTorque = sT;
        stockPeakTorqueRpm = rpm;
      }
      if (rpm >= car.redlineRpm * 0.4) {
        stockPowerSum += sH;
        stockPowerCount += 1;
      }
    }

    // Current (modified + faulty) point
    let currentTorque: number | null = null;
    let currentHp: number | null = null;
    if (rpm <= effectiveRedlineRpm) {
      let cT = interpolateTorque(baseCurrentCurve, rpm);

      // Apply non-swap mods with band shaping
      let totalModTorqueFactor = 1;
      let flatTorqueAdd = 0;
      for (const mod of activeMods) {
        if (mod.swapProfile) continue;
        const weight = getBandWeight(mod.rpmBand, rpm, effectiveRedlineRpm);
        // Blend hpPct (upper-RPM flow) & torquePct cleanly into torque multiplier
        const rpmNorm = (rpm - 1000) / (effectiveRedlineRpm - 1000);
        const blendedPct =
          mod.torquePct * (1 - rpmNorm * 0.45) + mod.hpPct * (rpmNorm * 0.45);
        totalModTorqueFactor *= 1 + (blendedPct / 100) * weight;
        if (mod.torqueFlat) {
          flatTorqueAdd += mod.torqueFlat * weight;
        }
      }
      cT = cT * totalModTorqueFactor + flatTorqueAdd;

      // Apply active fault penalties with deterministic instability waveform
      let faultMultiplier = 1;
      for (let idx = 0; idx < activeFaults.length; idx++) {
        const fault = activeFaults[idx];
        const bandWeight = getBandWeight(
          fault.penalties.affectedBand,
          rpm,
          effectiveRedlineRpm
        );
        const rpmNorm = (rpm - 1000) / (effectiveRedlineRpm - 1000);
        const blendedPenaltyPct =
          fault.penalties.torquePct * (1 - rpmNorm * 0.45) +
          fault.penalties.hpPct * (rpmNorm * 0.45);

        let localDrop = (blendedPenaltyPct / 100) * bandWeight;

        // Deterministic roughness dip for misfire / CKP / dirty throttle
        if (fault.penalties.rpmInstability > 0) {
          const wave =
            Math.sin((rpm / 320) + idx * 1.7) * 0.5 +
            Math.cos((rpm / 510) + idx * 0.9) * 0.5;
          const dip = Math.min(0, wave) * fault.penalties.rpmInstability * 0.08;
          localDrop += dip;
        }

        faultMultiplier *= Math.max(0.35, 1 + localDrop);
      }

      cT = Math.max(10, cT * Math.max(0.28, faultMultiplier));
      const cH = torqueToHp(cT, rpm);

      currentTorque = round1(cT);
      currentHp = round1(cH);

      if (cH > currentPeakHp) {
        currentPeakHp = cH;
        currentPeakHpRpm = rpm;
      }
      if (cT > currentPeakTorque) {
        currentPeakTorque = cT;
        currentPeakTorqueRpm = rpm;
      }
      if (rpm >= effectiveRedlineRpm * 0.4) {
        currentPowerSum += cH;
        currentPowerCount += 1;
      }
    }

    return {
      rpm,
      stockHp,
      stockTorque,
      currentHp,
      currentTorque,
    };
  });

  // Weight, Distribution & Center of Gravity
  const weightDeltaKg = round1(
    activeMods.reduce((sum, m) => sum + m.weightDeltaKg, 0)
  );
  const currentWeightKg = Math.max(580, round1(car.curbWeightKg + weightDeltaKg));

  const frontDistDeltaPct = round1(
    activeMods.reduce((sum, m) => sum + (m.frontWeightBiasDeltaPct ?? 0), 0)
  );
  const currentFrontDistPct = round1(
    Math.min(68, Math.max(52, car.frontWeightPct + frontDistDeltaPct))
  );
  const currentRearDistPct = round1(100 - currentFrontDistPct);

  const cogDeltaMm = Math.round(
    activeMods.reduce((sum, m) => sum + m.cogShiftMm, 0)
  );
  const currentCogMm = Math.max(430, car.cogHeightMm + cogDeltaMm);

  // Power-to-weight (HP / metric ton)
  const stockPowerToWeight = round1((stockPeakHp / car.curbWeightKg) * 1000);
  const currentPowerToWeight = round1((currentPeakHp / currentWeightKg) * 1000);
  const powerToWeightDelta = round1(currentPowerToWeight - stockPowerToWeight);

  // 0-100 km/h physics calculation
  const stockAvgPower = stockPowerCount > 0 ? stockPowerSum / stockPowerCount : stockPeakHp;
  const currentAvgPower =
    currentPowerCount > 0 ? currentPowerSum / currentPowerCount : currentPeakHp;

  const effectivePowerRatio =
    (0.55 * (currentPeakHp / Math.max(1, stockPeakHp)) +
      0.45 * (currentAvgPower / Math.max(1, stockAvgPower))) *
    (car.curbWeightKg / currentWeightKg);

  const tractionBonusPct = activeMods.reduce(
    (sum, m) => sum + (m.tractionLaunchPct ?? 0),
    0
  );
  const tractionFactor = 1 / (1 + tractionBonusPct / 150);

  // Kinematic scaling: t ~ (P/m)^(-0.76) adjusted for FWD traction ceiling
  const rawZeroToHundred =
    car.zeroToHundredSec *
    Math.pow(Math.max(0.25, effectivePowerRatio), -0.76) *
    tractionFactor;
  const currentZeroToHundred = round2(
    Math.min(35, Math.max(4.6, rawZeroToHundred))
  );
  const zeroToHundredDelta = round2(currentZeroToHundred - car.zeroToHundredSec);

  // 100-0 km/h braking physics calculation
  const modBrakeGripPct = activeMods.reduce((sum, m) => sum + m.brakingGripPct, 0);
  const faultBrakeGripPct = activeFaults.reduce(
    (sum, f) => sum + (f.penalties.brakingGripPct ?? 0),
    0
  );
  // Lower CoG improves braking balance subtly (~0.12% per mm lowered)
  const cogBrakeBonusPct = -cogDeltaMm * 0.12;
  const totalGripMultiplier = Math.max(
    0.58,
    1 + (modBrakeGripPct + faultBrakeGripPct + cogBrakeBonusPct) / 100
  );
  // Heavier car mildly taxes thermal/tire load (~0.25 exponent)
  const massBrakeFactor = Math.pow(currentWeightKg / car.curbWeightKg, 0.28);
  const currentBraking100To0 = round1(
    Math.min(65, Math.max(29.5, (car.braking100To0M * massBrakeFactor) / totalGripMultiplier))
  );
  const brakingDelta = round1(currentBraking100To0 - car.braking100To0M);

  // Fuel economy calculation
  const modFuelMultiplier = activeMods.reduce(
    (acc, m) => acc * (1 + m.fuelEconomyPct / 100),
    1
  );
  const faultFuelMultiplier = activeFaults.reduce(
    (acc, f) => acc * Math.max(0.45, 1 + f.penalties.fuelEconomyPct / 100),
    1
  );
  // Weight penalty/benefit on city mileage
  const cityMassFactor = Math.pow(car.curbWeightKg / currentWeightKg, 0.32);
  const hwyMassFactor = Math.pow(car.curbWeightKg / currentWeightKg, 0.14);

  const currentCityKmL = round1(
    Math.max(3.5, car.cityKmL * modFuelMultiplier * faultFuelMultiplier * cityMassFactor)
  );
  const currentHighwayKmL = round1(
    Math.max(5.0, car.highwayKmL * modFuelMultiplier * faultFuelMultiplier * hwyMassFactor)
  );
  const stockCombinedKmL = round1(car.cityKmL * 0.6 + car.highwayKmL * 0.4);
  const currentCombinedKmL = round1(currentCityKmL * 0.6 + currentHighwayKmL * 0.4);
  const combinedKmLDelta = round1(currentCombinedKmL - stockCombinedKmL);

  // Financial & Octane calculations
  const totalModsCostPkr = activeMods.reduce((sum, m) => sum + m.estimatedPkr, 0);
  const repairMinPkr = activeFaults.reduce(
    (sum, f) => sum + Math.min(...f.repairSolutions.map((r) => r.minPkr)),
    0
  );
  const repairMaxPkr = activeFaults.reduce(
    (sum, f) => sum + Math.max(...f.repairSolutions.map((r) => r.maxPkr)),
    0
  );

  let requiredOctane: OctaneRequirement = car.stockOctaneReq;
  for (const mod of activeMods) {
    if (OCTANE_RANK[mod.octaneReq] > OCTANE_RANK[requiredOctane]) {
      requiredOctane = mod.octaneReq;
    }
  }
  const octaneUpgraded = OCTANE_RANK[requiredOctane] > OCTANE_RANK[car.stockOctaneReq];

  // Subsystem status mapping for Visual System Inspector
  const allZones = Object.keys(ZONE_METADATA) as InspectorZone[];
  const subsystems = {} as Record<InspectorZone, SubsystemInspectionState>;

  for (const zone of allZones) {
    const zoneMods = activeMods.filter((m) => m.inspectorZone === zone);
    const zoneFaults = activeFaults.filter((f) => f.inspectorZone === zone);
    let status: ZoneStatus = 'stock';
    if (zoneMods.length > 0 && zoneFaults.length > 0) status = 'both';
    else if (zoneFaults.length > 0) status = 'faulty';
    else if (zoneMods.length > 0) status = 'modded';

    subsystems[zone] = {
      zone,
      label: ZONE_METADATA[zone].label,
      description: ZONE_METADATA[zone].description,
      status,
      activeMods: zoneMods,
      activeFaults: zoneFaults,
    };
  }

  return {
    car,
    activeMods,
    activeFaults,
    effectiveEngineCode: activeSwap?.swapProfile?.newEngineCode ?? car.engineCode,
    effectiveEngineConfig: activeSwap?.swapProfile?.newEngineConfig ?? car.engineConfig,
    effectiveDisplacementCc:
      activeSwap?.swapProfile?.newDisplacementCc ?? car.displacementCc,
    effectiveRedlineRpm,
    isSwapped: Boolean(activeSwap),
    dynoPoints,

    stockPeakHp: round1(stockPeakHp),
    stockPeakHpRpm,
    currentPeakHp: round1(currentPeakHp),
    currentPeakHpRpm,
    hpDelta: round1(currentPeakHp - stockPeakHp),
    hpDeltaPct: round1(((currentPeakHp - stockPeakHp) / Math.max(1, stockPeakHp)) * 100),

    stockPeakTorque: round1(stockPeakTorque),
    stockPeakTorqueRpm,
    currentPeakTorque: round1(currentPeakTorque),
    currentPeakTorqueRpm,
    torqueDelta: round1(currentPeakTorque - stockPeakTorque),
    torqueDeltaPct: round1(
      ((currentPeakTorque - stockPeakTorque) / Math.max(1, stockPeakTorque)) * 100
    ),

    stockPowerToWeight,
    currentPowerToWeight,
    powerToWeightDelta,

    stockZeroToHundred: car.zeroToHundredSec,
    currentZeroToHundred,
    zeroToHundredDelta,

    stockBraking100To0: car.braking100To0M,
    currentBraking100To0,
    brakingDelta,

    stockCityKmL: car.cityKmL,
    currentCityKmL,
    stockHighwayKmL: car.highwayKmL,
    currentHighwayKmL,
    stockCombinedKmL,
    currentCombinedKmL,
    combinedKmLDelta,

    stockWeightKg: car.curbWeightKg,
    currentWeightKg,
    weightDeltaKg,
    stockFrontDistPct: car.frontWeightPct,
    currentFrontDistPct,
    currentRearDistPct,
    frontDistDeltaPct,
    stockCogMm: car.cogHeightMm,
    currentCogMm,
    cogDeltaMm,

    totalModsCostPkr,
    repairMinPkr,
    repairMaxPkr,
    requiredOctane,
    octaneUpgraded,

    subsystems,
  };
}

export function formatPkr(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString('en-PK')}`;
}
