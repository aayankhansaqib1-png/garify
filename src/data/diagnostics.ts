import type { InspectorZone } from './mods';

export type DiagnosticSubsystem =
  | 'Ignition'
  | 'Fuel'
  | 'Air/Intake'
  | 'Exhaust/Cat'
  | 'Sensors'
  | 'Mechanical';

export type FaultSeverity = 'Warning' | 'Critical';

export interface RankedRootCause {
  cause: string;
  probabilityPct: number;
  localContext: string;
}

export interface RepairSolution {
  solution: string;
  partsPkrRange: string;
  laborPkrRange: string;
  minPkr: number;
  maxPkr: number;
  difficulty: 'DIY Easy' | 'Workshop' | 'Specialist';
}

export interface DiagnosticFault {
  id: string;
  obdCode: string;
  title: string;
  primarySymptom: string;
  symptoms: string[];
  severity: FaultSeverity;
  subsystem: DiagnosticSubsystem;
  inspectorZone: InspectorZone;
  turboOnly?: boolean;
  summary: string;
  penalties: {
    torquePct: number; // negative percentage, e.g. -18
    hpPct: number; // negative percentage
    fuelEconomyPct: number; // negative percentage
    brakingGripPct?: number; // negative percentage if applicable
    rpmInstability: number; // 0 to 1, simulates rough curve dips
    affectedBand: 'low' | 'mid' | 'high' | 'full';
  };
  rankedCauses: RankedRootCause[];
  diagnosticSteps: string[];
  repairSolutions: RepairSolution[];
}

export const DIAGNOSTIC_FAULTS: DiagnosticFault[] = [
  {
    id: 'fault-p0300-misfire',
    obdCode: 'P0300',
    title: 'Random / Multiple Cylinder Misfire',
    primarySymptom: 'Cylinder Misfire / Rough Idle',
    symptoms: [
      'Cylinder Misfire / Rough Idle',
      'Loss of Torque',
      'Engine Vibration with AC On',
      'Poor Fuel Average',
      'Flashing Check Engine Light',
    ],
    severity: 'Critical',
    subsystem: 'Ignition',
    inspectorZone: 'ignition',
    summary:
      'Incomplete combustion across one or more cylinders causing shuddering at idle, hesitation on acceleration, and unburnt fuel entering the catalytic converter.',
    penalties: {
      torquePct: -18,
      hpPct: -20,
      fuelEconomyPct: -22,
      rpmInstability: 0.75,
      affectedBand: 'full',
    },
    rankedCauses: [
      {
        cause: 'Fouled, counterfeit, or over-gapped spark plugs',
        probabilityPct: 42,
        localContext:
          'Very common in Pakistan due to manganese deposits from local fuel additives and non-genuine plugs sold in local markets.',
      },
      {
        cause: 'Weak or heat-cracked ignition coil pack (COP)',
        probabilityPct: 33,
        localContext:
          'High engine-bay heat in Honda City L13/L15 and Corolla 2NZ-FE degrades rubber coil boots, causing arc-to-ground under load.',
      },
      {
        cause: 'Clogged fuel injector or low rail pressure',
        probabilityPct: 16,
        localContext:
          'Water or rust contamination from underground fuel station tanks partially blocks injector spray cones.',
      },
      {
        cause: 'Intake manifold vacuum leak or low compression',
        probabilityPct: 9,
        localContext:
          'Brittle PCV or brake booster hoses on cars older than 7 years lean out individual cylinders.',
      },
    ],
    diagnosticSteps: [
      'Connect OBD-II scanner and read Freeze Frame + live Mode $06 per-cylinder misfire counters.',
      'Swap suspected cylinder ignition coil with an adjacent healthy cylinder and verify if the misfire code follows the coil.',
      'Pull spark plugs and inspect electrode gap, insulator cracks, and red/orange manganese fouling.',
      'Check Short Term & Long Term Fuel Trims (STFT/LTFT) at idle and 2,500 RPM to rule out vacuum or fuel starvation.',
    ],
    repairSolutions: [
      {
        solution: 'Replace all spark plugs with verified OEM NGK/Denso Iridium set',
        partsPkrRange: 'PKR 12,000 – 20,000',
        laborPkrRange: 'PKR 1,500 – 2,500',
        minPkr: 13500,
        maxPkr: 22500,
        difficulty: 'DIY Easy',
      },
      {
        solution: 'Replace failing ignition coil(s) & clean coil wells',
        partsPkrRange: 'PKR 9,000 – 18,000 / coil',
        laborPkrRange: 'PKR 1,500 – 3,000',
        minPkr: 10500,
        maxPkr: 21000,
        difficulty: 'DIY Easy',
      },
      {
        solution: 'Ultrasonic fuel injector cleaning + O-ring replacement',
        partsPkrRange: 'PKR 3,000 – 5,000',
        laborPkrRange: 'PKR 4,000 – 7,000',
        minPkr: 7000,
        maxPkr: 12000,
        difficulty: 'Workshop',
      },
    ],
  },
  {
    id: 'fault-p0351-coil',
    obdCode: 'P0351',
    title: 'Ignition Coil "A" Primary/Secondary Circuit Malfunction',
    primarySymptom: 'Cylinder Misfire / Rough Idle',
    symptoms: [
      'Cylinder Misfire / Rough Idle',
      'Loss of Torque',
      'Stalling at Traffic Signals',
      'Jerking Under Acceleration',
    ],
    severity: 'Critical',
    subsystem: 'Ignition',
    inspectorZone: 'ignition',
    summary:
      'ECU detects an open or shorted electrical signal on Cylinder 1 ignition coil circuit, dropping an entire cylinder offline.',
    penalties: {
      torquePct: -22,
      hpPct: -24,
      fuelEconomyPct: -25,
      rpmInstability: 0.9,
      affectedBand: 'full',
    },
    rankedCauses: [
      {
        cause: 'Failed Cylinder 1 Coil-on-Plug internal transistor',
        probabilityPct: 58,
        localContext:
          'Primary culprit on high-mileage Civic R18, City GM2, and Suzuki Alto R06A after engine bay pressure-washing.',
      },
      {
        cause: 'Corroded or broken coil grip connector clip',
        probabilityPct: 26,
        localContext:
          'Heat-brittle locking tabs break during tune-ups, letting the 3-pin plug vibrate loose over rough roads.',
      },
      {
        cause: 'Damaged wiring harness or blown ignition fuse',
        probabilityPct: 16,
        localContext:
          'Chafed loom near valve cover or rodent damage in parked vehicles.',
      },
    ],
    diagnosticSteps: [
      'Inspect Cylinder 1 3-pin coil connector for loose pins, moisture, or broken locking clips.',
      'With ignition ON, test for 12V supply and clean chassis ground at the coil harness using a multimeter.',
      'Swap Coil #1 with Coil #2, clear DTCs, and see if P0351 changes to P0352.',
      'Check ECU trigger pulse using a noid light or oscilloscope if power and ground are good.',
    ],
    repairSolutions: [
      {
        solution: 'Replace Cylinder 1 Ignition Coil (Genuine OEM / Denso / Hitachi)',
        partsPkrRange: 'PKR 10,000 – 19,000',
        laborPkrRange: 'PKR 1,000 – 2,000',
        minPkr: 11000,
        maxPkr: 21000,
        difficulty: 'DIY Easy',
      },
      {
        solution: 'Replace 3-pin coil pigtail connector & heat-shrink splice',
        partsPkrRange: 'PKR 1,200 – 2,500',
        laborPkrRange: 'PKR 1,500 – 3,000',
        minPkr: 2700,
        maxPkr: 5500,
        difficulty: 'Workshop',
      },
    ],
  },
  {
    id: 'fault-p0171-lean',
    obdCode: 'P0171',
    title: 'System Too Lean (Bank 1)',
    primarySymptom: 'Poor Fuel Average',
    symptoms: [
      'Poor Fuel Average',
      'Loss of Torque',
      'Hesitation on Highway Overtaking',
      'Engine Knocking / Pinging',
      'Rough Idle',
    ],
    severity: 'Warning',
    subsystem: 'Air/Intake',
    inspectorZone: 'intake',
    summary:
      'Excess unmetered air or insufficient fuel delivery forces the ECU to max out positive fuel trims (+25% LTFT), hurting torque and spiking combustion heat.',
    penalties: {
      torquePct: -14,
      hpPct: -13,
      fuelEconomyPct: -18,
      rpmInstability: 0.35,
      affectedBand: 'mid',
    },
    rankedCauses: [
      {
        cause: 'Contaminated Mass Air Flow (MAF) / MAP sensor',
        probabilityPct: 38,
        localContext:
          'Fine road dust bypassing cheap aftermarket air filters coats the MAF hot-wire element, under-reporting airflow.',
      },
      {
        cause: 'Vacuum leak (cracked intake boot, PCV hose, or manifold gasket)',
        probabilityPct: 30,
        localContext:
          'Rubber intake ducts crack around hose clamps due to high ambient engine-bay temperatures.',
      },
      {
        cause: 'Weak in-tank fuel pump or clogged fuel strainer',
        probabilityPct: 22,
        localContext:
          'Sediment-heavy local fuel clogs the fuel pump sock filter, causing pressure drop under wide-open throttle.',
      },
      {
        cause: 'Lazy upstream Air/Fuel (O2) sensor',
        probabilityPct: 10,
        localContext:
          'Fuel additives coat the zirconia tip, skewing lean feedback readings.',
      },
    ],
    diagnosticSteps: [
      'Monitor LTFT + STFT at idle vs. 3,000 RPM: if trims drop toward 0% at higher RPM, suspect a vacuum leak; if trims climb higher at RPM, suspect fuel delivery or MAF.',
      'Inspect accordion intake duct, PCV valve, and brake booster vacuum line for cracks or hissing.',
      'Read live MAF g/s at warm idle (should roughly match engine liters, e.g. 1.5–1.9 g/s for 1.8L).',
      'Measure fuel rail pressure with a mechanical gauge (typically 43–55 PSI depending on platform).',
    ],
    repairSolutions: [
      {
        solution: 'Clean MAF sensor with dedicated MAF cleaner + replace OEM air filter',
        partsPkrRange: 'PKR 3,500 – 6,500',
        laborPkrRange: 'PKR 1,000 – 1,500',
        minPkr: 4500,
        maxPkr: 8000,
        difficulty: 'DIY Easy',
      },
      {
        solution: 'Replace in-tank fuel filter assembly & test fuel pump motor',
        partsPkrRange: 'PKR 8,500 – 22,000',
        laborPkrRange: 'PKR 3,000 – 5,000',
        minPkr: 11500,
        maxPkr: 27000,
        difficulty: 'Workshop',
      },
      {
        solution: 'Smoke-test intake and replace cracked vacuum/intake hoses',
        partsPkrRange: 'PKR 3,000 – 9,000',
        laborPkrRange: 'PKR 2,500 – 4,500',
        minPkr: 5500,
        maxPkr: 13500,
        difficulty: 'Workshop',
      },
    ],
  },
  {
    id: 'fault-p0420-cat',
    obdCode: 'P0420',
    title: 'Catalyst System Efficiency Below Threshold (Choked Cat)',
    primarySymptom: 'Loss of Torque',
    symptoms: [
      'Loss of Torque',
      'Poor Fuel Average',
      'Sluggish Above 3,500 RPM',
      'Sulfur / Rotten Egg Exhaust Smell',
      'Engine Runs Hot on Motorway',
    ],
    severity: 'Warning',
    subsystem: 'Exhaust/Cat',
    inspectorZone: 'exhaust',
    summary:
      'Blocked or thermally degraded catalytic converter honeycomb creates heavy exhaust backpressure, choking upper-RPM breathing and slashing fuel mileage.',
    penalties: {
      torquePct: -15,
      hpPct: -21,
      fuelEconomyPct: -20,
      rpmInstability: 0.2,
      affectedBand: 'high',
    },
    rankedCauses: [
      {
        cause: 'Choked / melted catalytic converter honeycomb',
        probabilityPct: 54,
        localContext:
          'Extremely widespread in Pakistan from sulfur/MMT-laced petrol and driving with unresolved spark plug misfires.',
      },
      {
        cause: 'Faulty downstream (Bank 1 Sensor 2) O2 sensor',
        probabilityPct: 24,
        localContext:
          'Sensor mirrors upstream waveform prematurely when contaminated or worn past 100,000 km.',
      },
      {
        cause: 'Exhaust manifold or flex-pipe leak upstream of converter',
        probabilityPct: 22,
        localContext:
          'Bottoming out on high speed breakers cracks the exhaust flange, drawing fresh oxygen past the O2 sensors.',
      },
    ],
    diagnosticSteps: [
      'Graph upstream (B1S1) vs. downstream (B1S2) O2 sensor voltages at steady 2,000 RPM — a healthy cat keeps B1S2 flat around 0.6–0.7V.',
      'Measure exhaust backpressure via upstream O2 port (healthy reading < 1.5 PSI at 2,500 RPM).',
      'Use an infrared thermometer: outlet temperature of a working cat should be 30–60°C hotter than inlet.',
      'Borescope the ceramic monolith for soot blockage or melted cells before resorting to chemical washes.',
    ],
    repairSolutions: [
      {
        solution: 'Professional off-car catalytic converter flush & ultrasonic de-carboning',
        partsPkrRange: 'PKR 2,500 – 4,500',
        laborPkrRange: 'PKR 4,500 – 7,500',
        minPkr: 7000,
        maxPkr: 12000,
        difficulty: 'Workshop',
      },
      {
        solution: 'Replace catalytic converter with OEM/Kabli tested unit or 200-cell metallic cat',
        partsPkrRange: 'PKR 45,000 – 95,000',
        laborPkrRange: 'PKR 5,000 – 8,000',
        minPkr: 50000,
        maxPkr: 103000,
        difficulty: 'Specialist',
      },
      {
        solution: 'Replace downstream O2 sensor & reseal exhaust flange gasket',
        partsPkrRange: 'PKR 11,000 – 18,000',
        laborPkrRange: 'PKR 2,000 – 3,500',
        minPkr: 13000,
        maxPkr: 21500,
        difficulty: 'Workshop',
      },
    ],
  },
  {
    id: 'fault-p0335-crank',
    obdCode: 'P0335',
    title: 'Crankshaft Position Sensor "A" Circuit Failure',
    primarySymptom: 'Hard Starting',
    symptoms: [
      'Hard Starting',
      'Intermittent Engine Cut-Out When Hot',
      'Tachometer Drops to Zero',
      'Loss of Torque',
    ],
    severity: 'Critical',
    subsystem: 'Sensors',
    inspectorZone: 'sensors',
    summary:
      'Loss of crisp crankshaft timing reference forces limp-home timing retard, long cranking, or sudden stalling once the engine reaches operating temperature.',
    penalties: {
      torquePct: -25,
      hpPct: -28,
      fuelEconomyPct: -15,
      rpmInstability: 0.65,
      affectedBand: 'full',
    },
    rankedCauses: [
      {
        cause: 'Heat-failing Crankshaft Position (CKP) Hall/inductive sensor',
        probabilityPct: 60,
        localContext:
          'Classic failure on Corolla 2NZ/2ZR and Suzuki K10B/R06A during peak summer traffic jams when block temperatures soar.',
      },
      {
        cause: 'Oil-soaked connector or chafed shield wire near alternator',
        probabilityPct: 24,
        localContext:
          'Weeping timing cover seals saturate the lower CKP plug with oil and road grit.',
      },
      {
        cause: 'Damaged reluctor tone ring or stretched timing chain',
        probabilityPct: 16,
        localContext:
          'Occurs on high-mileage vehicles running overdue thick 20W-50 engine oil instead of 0W-20 / 5W-30.',
      },
    ],
    diagnosticSteps: [
      'Watch live OBD-II Engine RPM while cranking — a flat 0 RPM reading confirms missing CKP signal.',
      'Check sensor resistance (inductive type) or 5V reference & ground (Hall-effect type) at the sensor plug.',
      'Inspect sensor face for metallic debris or oil sludge buildup.',
      'Verify crank-to-cam correlation waveform if timing chain rattle is audible on cold startup.',
    ],
    repairSolutions: [
      {
        solution: 'Replace Crankshaft Position Sensor (OEM Genuine)',
        partsPkrRange: 'PKR 7,500 – 16,000',
        laborPkrRange: 'PKR 2,500 – 4,500',
        minPkr: 10000,
        maxPkr: 20500,
        difficulty: 'Workshop',
      },
      {
        solution: 'Repair CKP harness shield & degrease timing cover oil seepage',
        partsPkrRange: 'PKR 2,000 – 4,500',
        laborPkrRange: 'PKR 3,000 – 5,000',
        minPkr: 5000,
        maxPkr: 9500,
        difficulty: 'Workshop',
      },
    ],
  },
  {
    id: 'fault-p0217-overheat',
    obdCode: 'P0217',
    title: 'Engine Coolant Over-Temperature Condition',
    primarySymptom: 'Engine Overheating',
    symptoms: [
      'Engine Overheating',
      'AC Cuts Off in Traffic',
      'Loss of Torque',
      'Coolant Boiling in Reservoir',
    ],
    severity: 'Critical',
    subsystem: 'Mechanical',
    inspectorZone: 'cooling',
    summary:
      'Coolant exceeds safe operating threshold (>108°C). ECU aggressively pulls ignition timing to prevent head-gasket failure and shuts down the AC compressor.',
    penalties: {
      torquePct: -20,
      hpPct: -22,
      fuelEconomyPct: -14,
      rpmInstability: 0.3,
      affectedBand: 'full',
    },
    rankedCauses: [
      {
        cause: 'Scaled/choked radiator core from using tap water instead of coolant',
        probabilityPct: 44,
        localContext:
          'Using hard bore-water instead of ethylene-glycol coolant rusts water jackets and blocks thin aluminum radiator tubes within 1–2 summers.',
      },
      {
        cause: 'Stuck-closed thermostat valve or weak radiator fan motor',
        probabilityPct: 32,
        localContext:
          'Common on Civic FD/FB/FC and Alto HA36S; mechanics often remove the thermostat wrongly, hurting fuel average instead of replacing it.',
      },
      {
        cause: 'Weak radiator pressure cap (0.9 / 1.1 bar) or leaking water pump',
        probabilityPct: 16,
        localContext:
          'A cap that fails to hold pressure lowers coolant boiling point to 100°C in stop-and-go city jams.',
      },
      {
        cause: 'Blown cylinder head gasket',
        probabilityPct: 8,
        localContext:
          'Check for continuous exhaust bubbles in radiator neck or milky oil under filler cap.',
      },
    ],
    diagnosticSteps: [
      'Confirm actual coolant temperature via OBD-II ECT live data vs. cluster gauge.',
      'Check if radiator cooling fan triggers at ~93–96°C and runs at high speed when AC is switched on.',
      'Feel upper and lower radiator hoses at operating temp — a cold lower hose indicates a stuck thermostat or blocked radiator.',
      'Pressure-test cooling system to 1.1 bar and inspect cap seal for cracks.',
    ],
    repairSolutions: [
      {
        solution: 'Radiator service/replacement + OEM thermostat + genuine 50/50 coolant flush',
        partsPkrRange: 'PKR 16,000 – 38,000',
        laborPkrRange: 'PKR 4,000 – 7,000',
        minPkr: 20000,
        maxPkr: 45000,
        difficulty: 'Workshop',
      },
      {
        solution: 'Replace radiator fan motor / relay + OEM 1.1 bar pressure cap',
        partsPkrRange: 'PKR 8,500 – 18,000',
        laborPkrRange: 'PKR 2,000 – 3,500',
        minPkr: 10500,
        maxPkr: 21500,
        difficulty: 'Workshop',
      },
    ],
  },
  {
    id: 'fault-p0299-boost',
    obdCode: 'P0299',
    title: 'Turbocharger Underboost Condition',
    primarySymptom: 'Loss of Torque',
    symptoms: [
      'Loss of Torque',
      'Hissing Noise Under Acceleration',
      'Poor Fuel Average',
      'Limp Mode Above 3,000 RPM',
    ],
    severity: 'Warning',
    subsystem: 'Air/Intake',
    inspectorZone: 'intake',
    turboOnly: true,
    summary:
      'Actual manifold boost pressure falls significantly below ECU target, making a turbocharged engine feel slower than a naturally aspirated 1.5L.',
    penalties: {
      torquePct: -28,
      hpPct: -26,
      fuelEconomyPct: -12,
      rpmInstability: 0.25,
      affectedBand: 'mid',
    },
    rankedCauses: [
      {
        cause: 'Split intercooler charge pipe or loose boost clamp',
        probabilityPct: 48,
        localContext:
          'Plastic OEM charge pipes and rubber couplers on Civic 1.5T weaken under hot engine-bay pressure cycles.',
      },
      {
        cause: 'Sticking electronic wastegate actuator rod',
        probabilityPct: 32,
        localContext:
          'Known L15B7 wear point causing intermittent boost loss and metallic rattle on off-throttle deceleration.',
      },
      {
        cause: 'Leaking bypass valve (BOV) diaphragm',
        probabilityPct: 20,
        localContext:
          'Bleeds pressurized air back into the intake tract before reaching the throttle body.',
      },
    ],
    diagnosticSteps: [
      'Log Requested Boost vs. Actual MAP Boost via OBD-II during a 3rd-gear pull.',
      'Perform a 15 PSI boost leak pressure test from the turbo inlet to throttle body using soapy water.',
      'Verify electronic wastegate actuator voltage (target ~3.5V closed on L15B7) and linkage play.',
    ],
    repairSolutions: [
      {
        solution: 'Replace cracked charge pipe coupler & install T-bolt clamps',
        partsPkrRange: 'PKR 6,000 – 18,000',
        laborPkrRange: 'PKR 2,500 – 4,000',
        minPkr: 8500,
        maxPkr: 22000,
        difficulty: 'Workshop',
      },
      {
        solution: 'Calibrate or replace electronic wastegate actuator',
        partsPkrRange: 'PKR 32,000 – 55,000',
        laborPkrRange: 'PKR 5,000 – 9,000',
        minPkr: 37000,
        maxPkr: 64000,
        difficulty: 'Specialist',
      },
    ],
  },
  {
    id: 'fault-p0325-knock',
    obdCode: 'P0325',
    title: 'Knock Sensor Detonation / Low-Octane Timing Pull',
    primarySymptom: 'Loss of Torque',
    symptoms: [
      'Loss of Torque',
      'Metallic Pinging Under Load',
      'Poor Fuel Average',
      'Sluggish Uphill Climb',
    ],
    severity: 'Warning',
    subsystem: 'Fuel',
    inspectorZone: 'fuel',
    summary:
      'Low-grade petrol or a failing knock sensor causes the ECU to lock into a conservative safe ignition map, robbing 10–15% of mid-range punch.',
    penalties: {
      torquePct: -12,
      hpPct: -11,
      fuelEconomyPct: -12,
      rpmInstability: 0.25,
      affectedBand: 'mid',
    },
    rankedCauses: [
      {
        cause: 'Sub-standard / adulterated low-RON petrol',
        probabilityPct: 56,
        localContext:
          'Frequent issue at unverified highway pumps; high-compression i-VTEC and Turbo engines immediately pull 6–10 degrees of ignition advance.',
      },
      {
        cause: 'Excessive carbon deposits inside combustion chambers',
        probabilityPct: 24,
        localContext:
          'Short city trips and thick oil blow-by raise effective compression ratio and cause hot-spot pre-ignition.',
      },
      {
        cause: 'Faulty piezoelectric knock sensor or pinched wire',
        probabilityPct: 20,
        localContext:
          'Mounted under the intake manifold where heat and oil vapor degrade the single-wire shielding.',
      },
    ],
    diagnosticSteps: [
      'Check OBD-II Ignition Timing Advance and Knock Control (K.Con) value during light uphill acceleration.',
      'Refuel from a trusted company-operated PSO/Shell/Total Hi-Octane station and test if pinging vanishes.',
      'Test knock sensor circuit continuity if P0325 sets immediately on startup.',
    ],
    repairSolutions: [
      {
        solution: 'Drain/dilute poor fuel + refill 95 RON Hi-Octane + PEA fuel system cleaner',
        partsPkrRange: 'PKR 4,500 – 8,000',
        laborPkrRange: 'PKR 0 – 2,000',
        minPkr: 4500,
        maxPkr: 10000,
        difficulty: 'DIY Easy',
      },
      {
        solution: 'Replace OEM Knock Sensor & clean intake runners',
        partsPkrRange: 'PKR 9,500 – 17,000',
        laborPkrRange: 'PKR 4,500 – 7,500',
        minPkr: 14000,
        maxPkr: 24500,
        difficulty: 'Workshop',
      },
    ],
  },
  {
    id: 'fault-p0505-throttle',
    obdCode: 'P0505',
    title: 'Dirty Throttle Body / Idle Air Control Malfunction',
    primarySymptom: 'Hard Starting',
    symptoms: [
      'Hard Starting',
      'RPM Drop When Switching AC On',
      'Poor Fuel Average',
      'Stalling at Slow Speeds',
    ],
    severity: 'Warning',
    subsystem: 'Air/Intake',
    inspectorZone: 'intake',
    summary:
      'Carbon varnish around the throttle butterfly restricts idle airflow, causing unstable RPM dipping whenever the AC clutch engages or at cold start.',
    penalties: {
      torquePct: -7,
      hpPct: -5,
      fuelEconomyPct: -11,
      rpmInstability: 0.45,
      affectedBand: 'low',
    },
    rankedCauses: [
      {
        cause: 'Heavy carbon buildup on electronic throttle butterfly',
        probabilityPct: 68,
        localContext:
          'Very common every 25,000–35,000 km on City, Corolla, Cultus, and Alto due to dusty roads and crankcase oil vapors.',
      },
      {
        cause: 'Unperformed idle relearn after battery replacement',
        probabilityPct: 22,
        localContext:
          'Disconnecting the battery without performing an electronic throttle idle-learn causes low-RPM hunting.',
      },
      {
        cause: 'Worn Throttle Position Sensor (TPS) tracks',
        probabilityPct: 10,
        localContext:
          'Causes dead spots in pedal response and erratic gearshifts on automatic/AGS models.',
      },
    ],
    diagnosticSteps: [
      'Check live Throttle Position % at warm idle (typically 1.5–3.5%; values >5% indicate heavy carbon restriction).',
      'Remove intake hose and visually inspect the back edge of the throttle plate for black oil-soot ring.',
      'Perform OBD-II / manual Idle Air Volume Learn (IAVL) after cleaning.',
    ],
    repairSolutions: [
      {
        solution: 'Throttle body removal, safe throttle-plate cleaning & ECU idle relearn',
        partsPkrRange: 'PKR 1,200 – 2,000 (Cleaner + Gasket)',
        laborPkrRange: 'PKR 2,000 – 3,500',
        minPkr: 3200,
        maxPkr: 5500,
        difficulty: 'DIY Easy',
      },
    ],
  },
  {
    id: 'fault-c0035-brakes',
    obdCode: 'C0035',
    title: 'ABS Wheel Speed Sensor / Glazed Brake System Fault',
    primarySymptom: 'Long Braking Distance & ABS Light',
    symptoms: [
      'Long Braking Distance & ABS Light',
      'Steering Shudder Under Braking',
      'Spongy Brake Pedal',
    ],
    severity: 'Critical',
    subsystem: 'Mechanical',
    inspectorZone: 'brakes',
    summary:
      'Disabled ABS modulation combined with glazed pads or moisture-contaminated brake fluid drastically lengthens emergency 100-0 km/h stopping distance.',
    penalties: {
      torquePct: 0,
      hpPct: 0,
      fuelEconomyPct: -3,
      brakingGripPct: -22,
      rpmInstability: 0,
      affectedBand: 'full',
    },
    rankedCauses: [
      {
        cause: 'Damaged front wheel speed sensor or torn wire',
        probabilityPct: 45,
        localContext:
          'Often damaged during local suspension/axle bush work or splashed water in flooded underpasses.',
      },
      {
        cause: 'Glazed aftermarket brake pads & warped rotors',
        probabilityPct: 35,
        localContext:
          'Cheap hard-compound local pads overheat quickly, warping discs and slashing cold/wet bite.',
      },
      {
        cause: 'Old moisture-laden DOT 3 brake fluid',
        probabilityPct: 20,
        localContext:
          'Rarely flushed in routine maintenance; boiling water inside calipers causes sudden pedal fade.',
      },
    ],
    diagnosticSteps: [
      'Graph all four wheel speed sensors via OBD-II at 20 km/h to isolate the dead sensor channel.',
      'Measure brake rotor thickness, lateral runout, and pad lining depth.',
      'Test brake fluid moisture percentage with a boiling-point/moisture pen (>3% requires immediate flush).',
    ],
    repairSolutions: [
      {
        solution: 'Replace faulty ABS wheel speed sensor & inspect tone ring',
        partsPkrRange: 'PKR 6,500 – 14,000',
        laborPkrRange: 'PKR 1,500 – 3,000',
        minPkr: 8000,
        maxPkr: 17000,
        difficulty: 'Workshop',
      },
      {
        solution: 'Resurface/replace rotors, fit genuine pads & flush DOT 4 brake fluid',
        partsPkrRange: 'PKR 18,000 – 34,000',
        laborPkrRange: 'PKR 3,500 – 5,500',
        minPkr: 21500,
        maxPkr: 39500,
        difficulty: 'Workshop',
      },
    ],
  },
];
