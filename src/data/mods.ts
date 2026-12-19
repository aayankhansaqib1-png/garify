import type { TorquePoint } from './cars';

export type ModCategory =
  | 'Intake'
  | 'Exhaust'
  | 'Ignition/Fuel'
  | 'ECU Tuning'
  | 'Brakes'
  | 'Tires/Suspension'
  | 'Engine Swaps';

export type InspectorZone =
  | 'intake'
  | 'exhaust'
  | 'ignition'
  | 'fuel'
  | 'ecu'
  | 'brakes'
  | 'suspension'
  | 'engine'
  | 'cooling'
  | 'sensors';

export type RpmBand = 'low' | 'mid' | 'high' | 'full';

export type OctaneRequirement =
  | '92 RON (Regular)'
  | '95 RON (Hi-Octane)'
  | '97+ RON (Hi-Octane / Additive)';

export interface EngineSwapProfile {
  newEngineCode: string;
  newEngineConfig: string;
  newDisplacementCc: number;
  newRedlineRpm: number;
  newTorqueCurve: TorquePoint[];
  aspiration: 'NA' | 'Turbo';
}

export interface ModItem {
  id: string;
  name: string;
  category: ModCategory;
  inspectorZone: InspectorZone;
  exclusiveGroup?: string;
  compatibleCars: 'all' | string[];
  turboOnly?: boolean;
  naOnly?: boolean;
  hpPct: number;
  torquePct: number;
  hpFlat?: number;
  torqueFlat?: number;
  rpmBand: RpmBand;
  revLimitDelta?: number;
  weightDeltaKg: number;
  frontWeightBiasDeltaPct?: number;
  cogShiftMm: number;
  brakingGripPct: number;
  tractionLaunchPct?: number;
  fuelEconomyPct: number;
  estimatedPkr: number;
  octaneReq: OctaneRequirement;
  summary: string;
  localNotes: string;
  swapProfile?: EngineSwapProfile;
}

export const MOD_CATEGORIES: ModCategory[] = [
  'Intake',
  'Exhaust',
  'Ignition/Fuel',
  'ECU Tuning',
  'Brakes',
  'Tires/Suspension',
  'Engine Swaps',
];

export const MODS: ModItem[] = [
  // INTAKE
  {
    id: 'kn-dropin-filter',
    name: 'K&N High-Flow Drop-In Panel Filter',
    category: 'Intake',
    inspectorZone: 'intake',
    exclusiveGroup: 'intake-filter',
    compatibleCars: 'all',
    hpPct: 2.0,
    torquePct: 1.5,
    rpmBand: 'mid',
    weightDeltaKg: -0.4,
    cogShiftMm: 0,
    brakingGripPct: 0,
    fuelEconomyPct: 1.5,
    estimatedPkr: 16500,
    octaneReq: '92 RON (Regular)',
    summary: 'Oiled cotton-gauze direct replacement panel filter inside stock airbox.',
    localNotes:
      'Must be cleaned and re-oiled every 5,000 km in dusty Lahore/Karachi conditions; over-oiling can foul MAF sensors.',
  },
  {
    id: 'cold-air-intake',
    name: 'Heat-Shielded Cold Air Intake (CAI)',
    category: 'Intake',
    inspectorZone: 'intake',
    exclusiveGroup: 'intake-filter',
    compatibleCars: [
      'city-13-gm2',
      'city-15-aspire',
      'corolla-gli-13',
      'corolla-grande-18',
      'civic-18-ivtec',
      'civic-15-turbo',
      'suzuki-cultus-10',
    ],
    hpPct: 4.5,
    torquePct: 3.0,
    rpmBand: 'high',
    weightDeltaKg: -2.2,
    frontWeightBiasDeltaPct: -0.1,
    cogShiftMm: 0,
    brakingGripPct: 0,
    fuelEconomyPct: -1.5,
    estimatedPkr: 48000,
    octaneReq: '92 RON (Regular)',
    summary: 'Mandrel-bent aluminum intake tubing with sealed fender-well cone filter.',
    localNotes:
      'Avoid low bumper-mounted cones during monsoon flooding in Karachi/Lahore to prevent hydrolock; keep a heat shield for 45°C summer heat.',
  },
  {
    id: 'prl-intercooler-turbo',
    name: 'Bar-and-Plate Front Mount Intercooler',
    category: 'Intake',
    inspectorZone: 'cooling',
    compatibleCars: ['civic-15-turbo'],
    turboOnly: true,
    hpPct: 6.5,
    torquePct: 7.0,
    rpmBand: 'full',
    weightDeltaKg: 4.8,
    frontWeightBiasDeltaPct: 0.4,
    cogShiftMm: -2,
    brakingGripPct: 0,
    fuelEconomyPct: 1.0,
    estimatedPkr: 145000,
    octaneReq: '95 RON (Hi-Octane)',
    summary: 'High-capacity intercooler core eliminating intake air temp heat soak.',
    localNotes:
      'Essential for Pakistani summers above 42°C; prevents L15B7 ECU from pulling timing during back-to-back motorway pulls.',
  },

  // EXHAUST
  {
    id: 'stainless-catback',
    name: '2.25" Stainless Cat-Back Exhaust',
    category: 'Exhaust',
    inspectorZone: 'exhaust',
    exclusiveGroup: 'catback',
    compatibleCars: 'all',
    hpPct: 3.5,
    torquePct: 2.5,
    rpmBand: 'high',
    weightDeltaKg: -5.5,
    frontWeightBiasDeltaPct: 0.2,
    cogShiftMm: 0,
    brakingGripPct: 0,
    fuelEconomyPct: -1.0,
    estimatedPkr: 65000,
    octaneReq: '92 RON (Regular)',
    summary: 'Free-flow resonator and chambered sport muffler with TIG-welded piping.',
    localNotes:
      'Choose a resonated setup to avoid CVT drone on Grande and Civic models. Keeps factory catalytic converter intact.',
  },
  {
    id: 'headers-421-na',
    name: '4-2-1 Tubular Exhaust Headers + High-Flow Cat',
    category: 'Exhaust',
    inspectorZone: 'exhaust',
    exclusiveGroup: 'downpipe-header',
    compatibleCars: [
      'city-13-gm2',
      'city-15-aspire',
      'corolla-gli-13',
      'corolla-grande-18',
      'civic-18-ivtec',
      'suzuki-cultus-10',
    ],
    naOnly: true,
    hpPct: 6.0,
    torquePct: 5.5,
    rpmBand: 'mid',
    weightDeltaKg: -4.2,
    frontWeightBiasDeltaPct: -0.2,
    cogShiftMm: 0,
    brakingGripPct: 0,
    fuelEconomyPct: -2.0,
    estimatedPkr: 78000,
    octaneReq: '92 RON (Regular)',
    summary: 'Equal-length 4-2-1 exhaust manifold paired with 200-cell metallic cat.',
    localNotes:
      'Noticeable mid-range torque gain on L15A7 and R18A1. Requires O2 spacer or ECU reflash to prevent P0420 check engine light.',
  },
  {
    id: 'catted-downpipe-turbo',
    name: '3" High-Flow Catted Downpipe & Front Pipe',
    category: 'Exhaust',
    inspectorZone: 'exhaust',
    exclusiveGroup: 'downpipe-header',
    compatibleCars: ['civic-15-turbo'],
    turboOnly: true,
    hpPct: 9.5,
    torquePct: 11.0,
    rpmBand: 'mid',
    weightDeltaKg: -3.8,
    frontWeightBiasDeltaPct: -0.2,
    cogShiftMm: 0,
    brakingGripPct: 0,
    fuelEconomyPct: -2.5,
    estimatedPkr: 115000,
    octaneReq: '95 RON (Hi-Octane)',
    summary: 'Reduces turbine backpressure for faster spool and stronger top-end pull.',
    localNotes:
      'Always pair with a Stage 2 tune and 95+ RON fuel; running catless smells strongly in city traffic and triggers P0420.',
  },

  // IGNITION / FUEL
  {
    id: 'ngk-iridium-plugs',
    name: 'NGK Laser Iridium Spark Plugs (Heat Range -1)',
    category: 'Ignition/Fuel',
    inspectorZone: 'ignition',
    compatibleCars: 'all',
    hpPct: 1.5,
    torquePct: 1.5,
    rpmBand: 'full',
    weightDeltaKg: 0,
    cogShiftMm: 0,
    brakingGripPct: 0,
    fuelEconomyPct: 3.0,
    estimatedPkr: 18500,
    octaneReq: '92 RON (Regular)',
    summary: 'Fine-wire iridium electrodes for crisper combustion and knock margin.',
    localNotes:
      'Beware of counterfeit plugs in local auto markets — source verified Japanese NGK/Denso sets. Restores lost economy on older coils.',
  },
  {
    id: 'performance-ignition-coils',
    name: 'High-Output Ignition Coil Pack Set',
    category: 'Ignition/Fuel',
    inspectorZone: 'ignition',
    compatibleCars: [
      'city-13-gm2',
      'city-15-aspire',
      'corolla-grande-18',
      'civic-18-ivtec',
      'civic-15-turbo',
    ],
    hpPct: 2.0,
    torquePct: 2.0,
    rpmBand: 'high',
    weightDeltaKg: 0.2,
    cogShiftMm: 0,
    brakingGripPct: 0,
    fuelEconomyPct: 1.5,
    estimatedPkr: 52000,
    octaneReq: '92 RON (Regular)',
    summary: 'Higher secondary voltage output preventing high-RPM spark blowout.',
    localNotes:
      'Especially helpful on Civic 1.5T running elevated boost or high-mileage Honda L-series engines with heat-cycled OEM coils.',
  },
  {
    id: 'high-flow-injectors-pump',
    name: 'Upgraded Fuel Pump & Cleaned High-Flow Injectors',
    category: 'Ignition/Fuel',
    inspectorZone: 'fuel',
    compatibleCars: [
      'city-15-aspire',
      'corolla-grande-18',
      'civic-18-ivtec',
      'civic-15-turbo',
    ],
    hpPct: 3.5,
    torquePct: 3.0,
    rpmBand: 'high',
    weightDeltaKg: 0.5,
    cogShiftMm: 0,
    brakingGripPct: 0,
    fuelEconomyPct: -3.5,
    estimatedPkr: 68000,
    octaneReq: '95 RON (Hi-Octane)',
    summary: 'Supports higher fuel rail demand under sustained full-throttle tuning.',
    localNotes:
      'Pair with a fresh in-tank fuel filter; Pakistani fuel stations often carry sediment that clogs fine injector baskets.',
  },

  // ECU TUNING
  {
    id: 'ecu-stage1-na',
    name: 'Stage 1 Custom ECU Reflash (95 RON Calibration)',
    category: 'ECU Tuning',
    inspectorZone: 'ecu',
    exclusiveGroup: 'ecu-tune',
    compatibleCars: [
      'city-13-gm2',
      'city-15-aspire',
      'corolla-gli-13',
      'corolla-grande-18',
      'civic-18-ivtec',
      'suzuki-alto-660',
      'suzuki-cultus-10',
    ],
    naOnly: true,
    hpPct: 7.5,
    torquePct: 7.0,
    rpmBand: 'full',
    revLimitDelta: 300,
    weightDeltaKg: 0,
    cogShiftMm: 0,
    brakingGripPct: 0,
    fuelEconomyPct: 2.0,
    estimatedPkr: 55000,
    octaneReq: '95 RON (Hi-Octane)',
    summary: 'Sharper throttle mapping, optimized ignition timing, and lower VTEC/VVT-i engagement.',
    localNotes:
      'Requires consistent PSO/Shell/Total Hi-Octane. Removes factory drive-by-wire lag noticeably on City 1.3 and Corolla GLi.',
  },
  {
    id: 'ecu-stage1-turbo',
    name: 'KTuner / Hondata Stage 1+ Basemap (19.5 PSI)',
    category: 'ECU Tuning',
    inspectorZone: 'ecu',
    exclusiveGroup: 'ecu-tune',
    compatibleCars: ['civic-15-turbo'],
    turboOnly: true,
    hpPct: 21.0,
    torquePct: 24.0,
    rpmBand: 'mid',
    revLimitDelta: 250,
    weightDeltaKg: 0,
    cogShiftMm: 0,
    brakingGripPct: 0,
    fuelEconomyPct: -5.5,
    estimatedPkr: 135000,
    octaneReq: '95 RON (Hi-Octane)',
    summary: 'Raises target boost safely for CVT torque limits with earlier turbo spool.',
    localNotes:
      'Keep CVT fluid changed every 25,000 km with genuine HCF-2. Never mix regular petrol on this map — knock counts spike immediately.',
  },
  {
    id: 'ecu-stage2-turbo',
    name: 'Custom Dyno Stage 2 Pro-Tune (22 PSI + Pops)',
    category: 'ECU Tuning',
    inspectorZone: 'ecu',
    exclusiveGroup: 'ecu-tune',
    compatibleCars: ['civic-15-turbo'],
    turboOnly: true,
    hpPct: 32.0,
    torquePct: 33.0,
    rpmBand: 'full',
    revLimitDelta: 400,
    weightDeltaKg: 0,
    cogShiftMm: 0,
    brakingGripPct: 0,
    fuelEconomyPct: -11.0,
    estimatedPkr: 195000,
    octaneReq: '97+ RON (Hi-Octane / Additive)',
    summary: 'Full dyno calibration extracting maximum safe power with bolt-on hardware.',
    localNotes:
      'Mandatory intercooler + downpipe + 97 RON Hi-Octane (or octane booster). Monitor knock control closely in summer.',
  },

  // BRAKES
  {
    id: 'ceramic-brake-pads',
    name: 'Akebono / Brembo Ceramic Performance Brake Pads',
    category: 'Brakes',
    inspectorZone: 'brakes',
    exclusiveGroup: 'brake-pads',
    compatibleCars: 'all',
    hpPct: 0,
    torquePct: 0,
    rpmBand: 'full',
    weightDeltaKg: 0,
    cogShiftMm: 0,
    brakingGripPct: 8.0,
    fuelEconomyPct: 0,
    estimatedPkr: 24000,
    octaneReq: '92 RON (Regular)',
    summary: 'High-friction low-dust ceramic compound with consistent bite at elevated temps.',
    localNotes:
      'Eliminates brake fade on Margalla Hills / Murree descents and sudden motorway braking without chewing through OEM rotors.',
  },
  {
    id: 'slotted-rotors-braided',
    name: 'Slotted Rotors + Steel-Braided Lines + DOT 4 Fluid',
    category: 'Brakes',
    inspectorZone: 'brakes',
    exclusiveGroup: 'brake-kit',
    compatibleCars: [
      'city-13-gm2',
      'city-15-aspire',
      'corolla-gli-13',
      'corolla-grande-18',
      'civic-18-ivtec',
      'civic-15-turbo',
    ],
    hpPct: 0,
    torquePct: 0,
    rpmBand: 'full',
    weightDeltaKg: 2.5,
    frontWeightBiasDeltaPct: 0.1,
    cogShiftMm: -2,
    brakingGripPct: 14.5,
    fuelEconomyPct: -0.5,
    estimatedPkr: 95000,
    octaneReq: '92 RON (Regular)',
    summary: 'Slotted vented front discs with zero-expansion stainless brake hoses.',
    localNotes:
      'Firmware-firm pedal feel and significantly shorter 100-0 km/h emergency stops on M-2 Motorway.',
  },

  // TIRES / SUSPENSION
  {
    id: 'uhp-tires-light-alloys',
    name: 'Michelin Pilot Sport / Yokohama Advan + Flow-Formed Alloys',
    category: 'Tires/Suspension',
    inspectorZone: 'suspension',
    exclusiveGroup: 'wheels-tires',
    compatibleCars: 'all',
    hpPct: 0,
    torquePct: 0,
    rpmBand: 'full',
    weightDeltaKg: -11.0,
    frontWeightBiasDeltaPct: 0,
    cogShiftMm: -5,
    brakingGripPct: 12.0,
    tractionLaunchPct: 8.5,
    fuelEconomyPct: 2.5,
    estimatedPkr: 210000,
    octaneReq: '92 RON (Regular)',
    summary: 'Lower unsprung rotational mass with high-grip asymmetric UHP rubber.',
    localNotes:
      'Single best real-world safety and acceleration upgrade for Pakistani cars; slashes braking distance on dusty asphalt and improves launch grip.',
  },
  {
    id: 'lowering-springs',
    name: 'Tein / Eibach Progressive Lowering Springs (-25 mm)',
    category: 'Tires/Suspension',
    inspectorZone: 'suspension',
    exclusiveGroup: 'suspension-height',
    compatibleCars: 'all',
    hpPct: 0,
    torquePct: 0,
    rpmBand: 'full',
    weightDeltaKg: -1.8,
    frontWeightBiasDeltaPct: 0,
    cogShiftMm: -24,
    brakingGripPct: 3.5,
    tractionLaunchPct: 2.5,
    fuelEconomyPct: 1.0,
    estimatedPkr: 72000,
    octaneReq: '92 RON (Regular)',
    summary: 'Reduces body roll and center of gravity while preserving daily shock travel.',
    localNotes:
      'Sweet spot for Pakistani roads — lowers Corolla/City floatiness without scraping every residential speed breaker.',
  },
  {
    id: 'adjustable-coilovers',
    name: '32-Way Damping Adjustable Coilovers (-38 mm)',
    category: 'Tires/Suspension',
    inspectorZone: 'suspension',
    exclusiveGroup: 'suspension-height',
    compatibleCars: [
      'city-13-gm2',
      'city-15-aspire',
      'corolla-grande-18',
      'civic-18-ivtec',
      'civic-15-turbo',
      'suzuki-cultus-10',
    ],
    hpPct: 0,
    torquePct: 0,
    rpmBand: 'full',
    weightDeltaKg: -4.5,
    frontWeightBiasDeltaPct: -0.2,
    cogShiftMm: -38,
    brakingGripPct: 6.5,
    tractionLaunchPct: 5.5,
    fuelEconomyPct: 1.5,
    estimatedPkr: 235000,
    octaneReq: '92 RON (Regular)',
    summary: 'Monotube height and damping adjustable suspension for sharp turn-in and minimal squat.',
    localNotes:
      'Watch steep basement ramps and oversized cat-eyes in Lahore/Islamabad. Set damping to soft (clicks 6-10) for daily commutes.',
  },

  // ENGINE SWAPS
  {
    id: 'swap-l15a7-city',
    name: 'JDM L15A7 1.5 i-VTEC Bolt-In Swap',
    category: 'Engine Swaps',
    inspectorZone: 'engine',
    exclusiveGroup: 'engine-swap',
    compatibleCars: ['city-13-gm2'],
    hpPct: 0,
    torquePct: 0,
    rpmBand: 'full',
    weightDeltaKg: 14,
    frontWeightBiasDeltaPct: 0.8,
    cogShiftMm: 2,
    brakingGripPct: 0,
    fuelEconomyPct: -4.0,
    estimatedPkr: 340000,
    octaneReq: '92 RON (Regular)',
    summary: 'Clean factory-mount 1.5L i-VTEC swap with matching ECU and wiring loom.',
    localNotes:
      'Readily available at Bilal Gunj (Lahore) and Shershah (Karachi). Retains AC, stock mounts, and OEM reliability with +19 HP.',
    swapProfile: {
      newEngineCode: 'L15A7 (Swap)',
      newEngineConfig: '1.5L SOHC 16V i-VTEC I4',
      newDisplacementCc: 1497,
      newRedlineRpm: 6800,
      aspiration: 'NA',
      newTorqueCurve: [
        { rpm: 1000, torqueNm: 98 },
        { rpm: 1500, torqueNm: 112 },
        { rpm: 2000, torqueNm: 123 },
        { rpm: 2500, torqueNm: 131 },
        { rpm: 3000, torqueNm: 137 },
        { rpm: 3500, torqueNm: 141 },
        { rpm: 4000, torqueNm: 144 },
        { rpm: 4500, torqueNm: 146 },
        { rpm: 5000, torqueNm: 145 },
        { rpm: 5500, torqueNm: 141 },
        { rpm: 6000, torqueNm: 136 },
        { rpm: 6500, torqueNm: 130 },
        { rpm: 6800, torqueNm: 122 },
      ],
    },
  },
  {
    id: 'swap-k20a-honda',
    name: 'JDM K20A Type-R 2.0 DOHC i-VTEC Swap',
    category: 'Engine Swaps',
    inspectorZone: 'engine',
    exclusiveGroup: 'engine-swap',
    compatibleCars: ['civic-18-ivtec', 'city-15-aspire'],
    hpPct: 0,
    torquePct: 0,
    rpmBand: 'high',
    weightDeltaKg: 28,
    frontWeightBiasDeltaPct: 1.6,
    cogShiftMm: 6,
    brakingGripPct: 0,
    fuelEconomyPct: -22.0,
    estimatedPkr: 1350000,
    octaneReq: '97+ RON (Hi-Octane / Additive)',
    summary: 'High-revving 8,400 RPM legendary DOHC i-VTEC swap with 6-speed LSD gearbox.',
    localNotes:
      'Iconic Pakistani street/drag build. Requires upgraded radiator, Hasport mounts, and upgraded brakes to handle 215 HP safely.',
    swapProfile: {
      newEngineCode: 'K20A Type-R',
      newEngineConfig: '2.0L DOHC 16V i-VTEC I4',
      newDisplacementCc: 1998,
      newRedlineRpm: 8400,
      aspiration: 'NA',
      newTorqueCurve: [
        { rpm: 1000, torqueNm: 128 },
        { rpm: 1500, torqueNm: 142 },
        { rpm: 2000, torqueNm: 156 },
        { rpm: 2500, torqueNm: 168 },
        { rpm: 3000, torqueNm: 176 },
        { rpm: 3500, torqueNm: 183 },
        { rpm: 4000, torqueNm: 188 },
        { rpm: 4500, torqueNm: 193 },
        { rpm: 5000, torqueNm: 198 },
        { rpm: 5500, torqueNm: 202 },
        { rpm: 6000, torqueNm: 206 },
        { rpm: 6500, torqueNm: 205 },
        { rpm: 7000, torqueNm: 202 },
        { rpm: 7500, torqueNm: 198 },
        { rpm: 8000, torqueNm: 191 },
        { rpm: 8400, torqueNm: 178 },
      ],
    },
  },
  {
    id: 'swap-2zzge-corolla',
    name: 'Toyota 2ZZ-GE 1.8 VVTL-i (Yamaha Head) Swap',
    category: 'Engine Swaps',
    inspectorZone: 'engine',
    exclusiveGroup: 'engine-swap',
    compatibleCars: ['corolla-gli-13', 'corolla-grande-18'],
    hpPct: 0,
    torquePct: 0,
    rpmBand: 'high',
    weightDeltaKg: 24,
    frontWeightBiasDeltaPct: 1.3,
    cogShiftMm: 4,
    brakingGripPct: 0,
    fuelEconomyPct: -18.0,
    estimatedPkr: 850000,
    octaneReq: '95 RON (Hi-Octane)',
    summary: 'High-lift 8,200 RPM Yamaha-engineered 1.8L engine with 6-speed C60 transmission.',
    localNotes:
      'Cult-favorite Toyota sleeper swap in Islamabad and Lahore. Dramatic lift crossover at 6,200 RPM; inspect lift bolts before install.',
    swapProfile: {
      newEngineCode: '2ZZ-GE',
      newEngineConfig: '1.8L DOHC 16V VVTL-i I4',
      newDisplacementCc: 1796,
      newRedlineRpm: 8200,
      aspiration: 'NA',
      newTorqueCurve: [
        { rpm: 1000, torqueNm: 112 },
        { rpm: 1500, torqueNm: 126 },
        { rpm: 2000, torqueNm: 138 },
        { rpm: 2500, torqueNm: 147 },
        { rpm: 3000, torqueNm: 155 },
        { rpm: 3500, torqueNm: 162 },
        { rpm: 4000, torqueNm: 168 },
        { rpm: 4500, torqueNm: 172 },
        { rpm: 5000, torqueNm: 175 },
        { rpm: 5500, torqueNm: 176 },
        { rpm: 6000, torqueNm: 178 },
        { rpm: 6500, torqueNm: 181 },
        { rpm: 7000, torqueNm: 180 },
        { rpm: 7500, torqueNm: 176 },
        { rpm: 8000, torqueNm: 165 },
        { rpm: 8200, torqueNm: 154 },
      ],
    },
  },
  {
    id: 'swap-r06a-turbo-alto',
    name: 'JDM Alto Works R06A 660cc Turbo Swap',
    category: 'Engine Swaps',
    inspectorZone: 'engine',
    exclusiveGroup: 'engine-swap',
    compatibleCars: ['suzuki-alto-660'],
    hpPct: 0,
    torquePct: 0,
    rpmBand: 'mid',
    weightDeltaKg: 18,
    frontWeightBiasDeltaPct: 1.4,
    cogShiftMm: 5,
    brakingGripPct: 0,
    fuelEconomyPct: -14.0,
    estimatedPkr: 460000,
    octaneReq: '95 RON (Hi-Octane)',
    summary: 'Factory Japanese Alto Works turbo assembly with top-mount intercooler and ECU.',
    localNotes:
      'Transforms the 670 kg HA36S into a pocket rocket (+64% HP, +75% torque). Strongly recommended to pair with UHP tires and ceramic pads.',
    swapProfile: {
      newEngineCode: 'R06A-T (Works)',
      newEngineConfig: '0.66L DOHC Intercooled Turbo I3',
      newDisplacementCc: 658,
      newRedlineRpm: 7000,
      aspiration: 'Turbo',
      newTorqueCurve: [
        { rpm: 1000, torqueNm: 45 },
        { rpm: 1500, torqueNm: 62 },
        { rpm: 2000, torqueNm: 82 },
        { rpm: 2500, torqueNm: 94 },
        { rpm: 3000, torqueNm: 98 },
        { rpm: 3500, torqueNm: 97 },
        { rpm: 4000, torqueNm: 94 },
        { rpm: 4500, torqueNm: 90 },
        { rpm: 5000, torqueNm: 86 },
        { rpm: 5500, torqueNm: 82 },
        { rpm: 6000, torqueNm: 76 },
        { rpm: 6500, torqueNm: 68 },
        { rpm: 7000, torqueNm: 59 },
      ],
    },
  },
  {
    id: 'swap-m16a-cultus',
    name: 'Suzuki Swift Sport M16A 1.6L Swap',
    category: 'Engine Swaps',
    inspectorZone: 'engine',
    exclusiveGroup: 'engine-swap',
    compatibleCars: ['suzuki-cultus-10'],
    hpPct: 0,
    torquePct: 0,
    rpmBand: 'high',
    weightDeltaKg: 32,
    frontWeightBiasDeltaPct: 2.1,
    cogShiftMm: 6,
    brakingGripPct: 0,
    fuelEconomyPct: -24.0,
    estimatedPkr: 580000,
    octaneReq: '95 RON (Hi-Octane)',
    summary: 'High-compression 1.6L VVT inline-4 delivering 134 HP in an 850 kg hatchback.',
    localNotes:
      'Popular Suzuki enthusiast build in Karachi & Rawalpindi. Requires custom driveshafts, upgraded cooling fan, and wider tires.',
    swapProfile: {
      newEngineCode: 'M16A',
      newEngineConfig: '1.6L DOHC 16V VVT I4',
      newDisplacementCc: 1586,
      newRedlineRpm: 7200,
      aspiration: 'NA',
      newTorqueCurve: [
        { rpm: 1000, torqueNm: 96 },
        { rpm: 1500, torqueNm: 112 },
        { rpm: 2000, torqueNm: 124 },
        { rpm: 2500, torqueNm: 134 },
        { rpm: 3000, torqueNm: 142 },
        { rpm: 3500, torqueNm: 149 },
        { rpm: 4000, torqueNm: 156 },
        { rpm: 4500, torqueNm: 160 },
        { rpm: 5000, torqueNm: 158 },
        { rpm: 5500, torqueNm: 154 },
        { rpm: 6000, torqueNm: 148 },
        { rpm: 6500, torqueNm: 143 },
        { rpm: 7000, torqueNm: 136 },
        { rpm: 7200, torqueNm: 128 },
      ],
    },
  },
];
