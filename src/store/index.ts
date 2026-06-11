import { create } from "zustand";
import type {
  Scheme,
  RoomParams,
  OutdoorCurve,
  AcPeriod,
  AcSpec,
  SimResult,
} from "@/types";
import { generateTypicalSummerDay, runSimulation } from "@/utils/simulation";

const uid = () => Math.random().toString(36).slice(2, 10);

interface SimResultWithId extends SimResult {
  schemeId: string;
  schemeName: string;
}

interface AppState {
  currentScheme: Scheme;
  schemes: Scheme[];
  currentResult: SimResultWithId | null;
  savedResults: SimResultWithId[];
  setRoomParams: (room: Partial<RoomParams>) => void;
  setOutdoorCurve: (curve: OutdoorCurve) => void;
  addAcPeriod: (period?: Partial<AcPeriod>) => void;
  updateAcPeriod: (id: string, patch: Partial<AcPeriod>) => void;
  removeAcPeriod: (id: string) => void;
  setAcSpec: (spec: Partial<AcSpec>) => void;
  setElectricityPrice: (price: number) => void;
  setSchemeName: (name: string) => void;
  simulate: () => void;
  saveScheme: (name?: string) => void;
  loadScheme: (id: string) => void;
  deleteScheme: (id: string) => void;
}

const defaultRoom: RoomParams = {
  area: 20,
  height: 2.8,
  initialTemp: 30,
  insulation: 0.6,
  orientation: "south",
  windowArea: 0.25,
};

const defaultAc: AcSpec = {
  coolingPower: 3500,
  ratedPower: 1100,
  cop: 3.2,
};

const defaultPeriods: AcPeriod[] = [
  {
    id: uid(),
    startHour: 22,
    endHour: 7,
    targetTemp: 26,
    fanSpeed: "auto",
  },
  {
    id: uid(),
    startHour: 13,
    endHour: 16,
    targetTemp: 26,
    fanSpeed: "auto",
  },
];

const createDefaultScheme = (): Scheme => ({
  id: uid(),
  name: "当前方案",
  room: { ...defaultRoom },
  outdoor: generateTypicalSummerDay(),
  acPeriods: defaultPeriods.map((p) => ({ ...p, id: uid() })),
  acSpec: { ...defaultAc },
  electricityPrice: 0.6,
});

const initialScheme = createDefaultScheme();

export const useAppStore = create<AppState>((set, get) => ({
  currentScheme: initialScheme,
  schemes: [],
  currentResult: null,
  savedResults: [],

  setRoomParams: (room) =>
    set((s) => ({
      currentScheme: {
        ...s.currentScheme,
        room: { ...s.currentScheme.room, ...room },
      },
    })),

  setOutdoorCurve: (outdoor) =>
    set((s) => ({
      currentScheme: { ...s.currentScheme, outdoor: [...outdoor] },
    })),

  addAcPeriod: (period) =>
    set((s) => {
      const newPeriod: AcPeriod = {
        id: uid(),
        startHour: 8,
        endHour: 22,
        targetTemp: 26,
        fanSpeed: "auto",
        ...period,
      };
      return {
        currentScheme: {
          ...s.currentScheme,
          acPeriods: [...s.currentScheme.acPeriods, newPeriod],
        },
      };
    }),

  updateAcPeriod: (id, patch) =>
    set((s) => ({
      currentScheme: {
        ...s.currentScheme,
        acPeriods: s.currentScheme.acPeriods.map((p) =>
          p.id === id ? { ...p, ...patch } : p,
        ),
      },
    })),

  removeAcPeriod: (id) =>
    set((s) => ({
      currentScheme: {
        ...s.currentScheme,
        acPeriods: s.currentScheme.acPeriods.filter((p) => p.id !== id),
      },
    })),

  setAcSpec: (spec) =>
    set((s) => ({
      currentScheme: {
        ...s.currentScheme,
        acSpec: { ...s.currentScheme.acSpec, ...spec },
      },
    })),

  setElectricityPrice: (electricityPrice) =>
    set((s) => ({
      currentScheme: { ...s.currentScheme, electricityPrice },
    })),

  setSchemeName: (name) =>
    set((s) => ({ currentScheme: { ...s.currentScheme, name } })),

  simulate: () => {
    const scheme = get().currentScheme;
    const result = runSimulation(scheme);
    set({
      currentResult: {
        ...result,
        schemeId: scheme.id,
        schemeName: scheme.name,
      },
    });
  },

  saveScheme: (name) => {
    const { currentScheme, schemes, savedResults } = get();
    const newScheme: Scheme = {
      ...currentScheme,
      id: uid(),
      name: name || `方案 ${schemes.length + 1}`,
      acPeriods: currentScheme.acPeriods.map((p) => ({ ...p, id: uid() })),
    };
    const result = runSimulation(newScheme);
    const newResult: SimResultWithId = {
      ...result,
      schemeId: newScheme.id,
      schemeName: newScheme.name,
    };
    set({
      schemes: [...schemes, newScheme],
      savedResults: [...savedResults, newResult],
      currentScheme: { ...get().currentScheme },
    });
  },

  loadScheme: (id) => {
    const scheme = get().schemes.find((s) => s.id === id);
    if (!scheme) return;
    const result = runSimulation(scheme);
    set({
      currentScheme: {
        ...scheme,
        id: uid(),
        acPeriods: scheme.acPeriods.map((p) => ({ ...p, id: uid() })),
      },
      currentResult: {
        ...result,
        schemeId: scheme.id,
        schemeName: scheme.name,
      },
    });
  },

  deleteScheme: (id) =>
    set((s) => ({
      schemes: s.schemes.filter((p) => p.id !== id),
      savedResults: s.savedResults.filter((r) => r.schemeId !== id),
    })),

  clearCompare: () => set({ savedResults: [] }),
}));
