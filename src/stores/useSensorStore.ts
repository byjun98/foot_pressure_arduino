import { create } from 'zustand';
import type { SensorDataPoint } from '../types';

interface SensorState {
    data: SensorDataPoint[][];
    isRecording: boolean;
    recordedData: SensorDataPoint[][] | null;
    isConnected: boolean;
    deviceName: string | null;
    addData: (newData: SensorDataPoint[]) => void;
    clearData: () => void;
    setRecording: (recording: boolean) => void;
    setRecordedData: (data: SensorDataPoint[][] | null) => void;
    captureRecordedData: () => void;
    setConnected: (connected: boolean) => void;
    setDeviceName: (name: string | null) => void;
}

const MAX_HISTORY = 30;

export const useSensorStore = create<SensorState>((set, get) => ({
    data: Array.from({ length: 16 }, () => []),
    isRecording: false,
    recordedData: null,
    isConnected: false,
    deviceName: null,

    addData: (newData) =>
        set((state) => ({
            data: state.data.map((sensorHistory, index) => {
                const point = newData[index];
                if (!point) return sensorHistory;
                const updated = [...sensorHistory, point];
                return updated.length > MAX_HISTORY ? updated.slice(-MAX_HISTORY) : updated;
            }),
        })),

    clearData: () => set({ data: Array.from({ length: 16 }, () => []) }),

    setRecording: (recording) => set({ isRecording: recording }),

    setRecordedData: (data) => set({ recordedData: data }),

    // Fixes the closure capture issue — reads current state at call time
    captureRecordedData: () => {
        const currentData = get().data;
        set({ recordedData: currentData.map((arr) => [...arr]) });
    },

    setConnected: (connected) => set({ isConnected: connected }),
    setDeviceName: (name) => set({ deviceName: name }),
}));
