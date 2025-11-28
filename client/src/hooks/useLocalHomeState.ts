import { useState, useCallback, useEffect } from "react";
import type { HomeState, SceneType, ScheduleRepeat } from "@shared/schema";
import {
  applyScene,
  toggleDevice,
  setThermostat,
  addSchedule,
  removeSchedule,
  turnAllOff,
  setActiveRoom,
  getDefaultState,
} from "@/lib/smartHomeState";

const STORAGE_KEY = "smartstay_home_state";

export function useLocalHomeState() {
  const [state, setState] = useState<HomeState | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      setState(stored ? JSON.parse(stored) : getDefaultState());
    } catch {
      setState(getDefaultState());
    }
  }, []);

  const saveState = useCallback((newState: HomeState) => {
    setState(newState);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
  }, []);

  return { state, saveState };
}

export function useApplyScene() {
  const { state, saveState } = useLocalHomeState();

  return {
    mutate: (scene: SceneType, options?: { onSuccess?: (state: HomeState) => void }) => {
      if (!state) return;
      const newState = applyScene(scene, state);
      saveState(newState);
      options?.onSuccess?.(newState);
    },
    isPending: false,
  };
}

export function useToggleDevice() {
  const { state, saveState } = useLocalHomeState();

  return {
    mutate: (
      { room, device }: { room: string; device: string },
      options?: { onSuccess?: (state: HomeState) => void; onError?: () => void }
    ) => {
      if (!state) {
        options?.onError?.();
        return;
      }
      const newState = toggleDevice(state, room, device);
      saveState(newState);
      options?.onSuccess?.(newState);
    },
    isPending: false,
  };
}

export function useSetTemperature() {
  const { state, saveState } = useLocalHomeState();

  return {
    mutate: (
      { room, device, temp }: { room: string; device: string; temp: number },
      options?: { onSuccess?: () => void; onError?: () => void }
    ) => {
      if (!state) {
        options?.onError?.();
        return;
      }
      const newState = setThermostat(state, room, device, temp);
      saveState(newState);
      options?.onSuccess?.();
    },
    isPending: false,
  };
}

export function useCreateSchedule() {
  const { state, saveState } = useLocalHomeState();

  return {
    mutate: (
      { devicePath, time, repeat }: { devicePath: string; time: string; repeat: ScheduleRepeat },
      options?: { onSuccess?: () => void; onError?: () => void }
    ) => {
      if (!state) {
        options?.onError?.();
        return;
      }
      const newState = addSchedule(state, devicePath, time, repeat);
      saveState(newState);
      options?.onSuccess?.();
    },
    isPending: false,
  };
}

export function useDeleteSchedule() {
  const { state, saveState } = useLocalHomeState();

  return {
    mutate: (
      scheduleId: string,
      options?: { onSuccess?: () => void; onError?: () => void }
    ) => {
      if (!state) {
        options?.onError?.();
        return;
      }
      const newState = removeSchedule(state, scheduleId);
      saveState(newState);
      options?.onSuccess?.();
    },
    isPending: false,
  };
}

export function useTurnAllOff() {
  const { state, saveState } = useLocalHomeState();

  return {
    mutate: (
      _undefined: undefined,
      options?: { onSuccess?: () => void; onError?: () => void }
    ) => {
      if (!state) {
        options?.onError?.();
        return;
      }
      const newState = turnAllOff(state);
      saveState(newState);
      options?.onSuccess?.();
    },
    isPending: false,
  };
}

export function useSelectRoom() {
  const { state, saveState } = useLocalHomeState();

  return {
    mutate: (room: string) => {
      if (!state) return;
      const newState = setActiveRoom(state, room);
      saveState(newState);
    },
  };
}
