import { useEffect, useMemo, useState } from 'react';
import { CARS, type CarSpec } from './data/cars';
import { MODS, type InspectorZone, type ModItem } from './data/mods';
import {
  getCompatibleFaultsForCar,
  getCompatibleModsForCar,
  simulatePerformance,
} from './engine/physics';
import { DiagnosticStudio } from './components/DiagnosticStudio';
import { PerformanceModLab } from './components/PerformanceModLab';
import { TopBar, type WorkspaceTab } from './components/TopBar';
import { VisualSystemInspector } from './components/VisualSystemInspector';

interface SavedSession {
  carId: string;
  activeModIds: string[];
  activeFaultIds: string[];
}

const STORAGE_KEY = 'autolab-pk-session-v1';

function loadInitialSession(): SavedSession {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedSession>;
      if (parsed.carId && CARS.some((c) => c.id === parsed.carId)) {
        return {
          carId: parsed.carId,
          activeModIds: Array.isArray(parsed.activeModIds) ? parsed.activeModIds : [],
          activeFaultIds: Array.isArray(parsed.activeFaultIds)
            ? parsed.activeFaultIds
            : [],
        };
      }
    }
  } catch {
    // Ignore malformed storage
  }
  return {
    carId: CARS[0].id,
    activeModIds: [],
    activeFaultIds: [],
  };
}

export default function App() {
  const initial = useMemo(() => loadInitialSession(), []);

  const [selectedCarId, setSelectedCarId] = useState<string>(initial.carId);
  const [activeModIds, setActiveModIds] = useState<string[]>(initial.activeModIds);
  const [activeFaultIds, setActiveFaultIds] = useState<string[]>(
    initial.activeFaultIds
  );
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('mod-lab');
  const [selectedZone, setSelectedZone] = useState<InspectorZone>('engine');

  const selectedCar: CarSpec = useMemo(
    () => CARS.find((c) => c.id === selectedCarId) ?? CARS[0],
    [selectedCarId]
  );

  useEffect(() => {
    try {
      const payload: SavedSession = {
        carId: selectedCarId,
        activeModIds,
        activeFaultIds,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota issues
    }
  }, [selectedCarId, activeModIds, activeFaultIds]);

  const simulation = useMemo(
    () => simulatePerformance(selectedCar, activeModIds, activeFaultIds),
    [selectedCar, activeModIds, activeFaultIds]
  );

  const handleSelectCar = (car: CarSpec) => {
    setSelectedCarId(car.id);
    const compatibleModSet = new Set(
      getCompatibleModsForCar(car, []).map((m) => m.id)
    );
    const nextMods = activeModIds.filter(
      (id) =>
        compatibleModSet.has(id) &&
        !MODS.find((m) => m.id === id)?.swapProfile
    );
    const compatibleFaultSet = new Set(
      getCompatibleFaultsForCar(car, nextMods).map((f) => f.id)
    );
    setActiveModIds(nextMods);
    setActiveFaultIds((prev) => prev.filter((id) => compatibleFaultSet.has(id)));
  };

  const handleToggleMod = (mod: ModItem) => {
    setActiveModIds((prev) => {
      if (prev.includes(mod.id)) {
        const next = prev.filter((id) => id !== mod.id);
        const validSet = new Set(
          getCompatibleModsForCar(selectedCar, next).map((m) => m.id)
        );
        return next.filter((id) => validSet.has(id));
      }

      let next = prev;
      if (mod.exclusiveGroup) {
        next = prev.filter((id) => {
          const existing = MODS.find((m) => m.id === id);
          return existing?.exclusiveGroup !== mod.exclusiveGroup;
        });
      }
      next = [...next, mod.id];

      const validSet = new Set(
        getCompatibleModsForCar(selectedCar, next).map((m) => m.id)
      );
      return next.filter((id) => validSet.has(id));
    });
  };

  const handleToggleFault = (faultId: string) => {
    setActiveFaultIds((prev) =>
      prev.includes(faultId)
        ? prev.filter((id) => id !== faultId)
        : [...prev, faultId]
    );
  };

  const handleResetAll = () => {
    setActiveModIds([]);
    setActiveFaultIds([]);
  };

  const handleInspectZoneFromFault = (zone: InspectorZone) => {
    setSelectedZone(zone);
    setActiveTab('inspector');
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#09090B]">
      <TopBar
        selectedCar={selectedCar}
        onSelectCar={handleSelectCar}
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        simulation={simulation}
        onResetAll={handleResetAll}
      />

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:py-8">
        {activeTab === 'mod-lab' && (
          <PerformanceModLab
            simulation={simulation}
            activeModIds={activeModIds}
            onToggleMod={handleToggleMod}
            onClearMods={() => setActiveModIds([])}
            onJumpToDiagnostics={() => setActiveTab('diagnostics')}
          />
        )}

        {activeTab === 'diagnostics' && (
          <DiagnosticStudio
            simulation={simulation}
            activeFaultIds={activeFaultIds}
            onToggleFault={handleToggleFault}
            onClearFaults={() => setActiveFaultIds([])}
            onInspectZone={handleInspectZoneFromFault}
          />
        )}

        {activeTab === 'inspector' && (
          <VisualSystemInspector
            simulation={simulation}
            selectedZone={selectedZone}
            onSelectZone={setSelectedZone}
            activeModIds={activeModIds}
            activeFaultIds={activeFaultIds}
            onToggleMod={handleToggleMod}
            onToggleFault={handleToggleFault}
          />
        )}
      </main>
    </div>
  );
}
