import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { MotiView } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import ChartWebView from '../components/ChartWebView';
import SensorSelector from '../components/SensorSelector';
import { useSensorStore } from '../stores/useSensorStore';

export default function HomeScreen() {
    const navigation = useNavigation<any>();
    const { data, addData, isRecording, setRecording, captureRecordedData } = useSensorStore();

    const [currentSensor, setCurrentSensor] = useState(0);
    const [is3D, setIs3D] = useState(true);
    const [isAllSensors, setIsAllSensors] = useState(false);
    const [showTable, setShowTable] = useState(false);
    const [sensorValues, setSensorValues] = useState<number[]>([]);
    const [isDemoRunning, setIsDemoRunning] = useState(false);
    const recordIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    useEffect(() => {
        if (data && data.length > 0) {
            if (isAllSensors) {
                const allData = data.flat().slice(-16);
                setSensorValues(allData.map((d) => d?.[2] ?? 0));
            } else {
                const sensorData = data[currentSensor];
                if (sensorData) {
                    setSensorValues(sensorData.slice(-10).map((d) => d?.[2] ?? 0));
                }
            }
        }
    }, [data, currentSensor, isAllSensors]);

    // Auto-generate demo data
    useEffect(() => {
        if (!isDemoRunning) return;
        const interval = setInterval(() => {
            const fakeData = Array.from(
                { length: 16 },
                (_, i) =>
                    [Math.floor(i / 4), i % 4, Math.floor(Math.random() * 100)] as [number, number, number],
            );
            addData(fakeData);
        }, 800);
        return () => clearInterval(interval);
    }, [isDemoRunning, addData]);

    const handleRecord = () => {
        setRecording(true);
        setIsDemoRunning(true);

        // Clear any existing interval
        if (recordIntervalRef.current) clearInterval(recordIntervalRef.current);

        setTimeout(() => {
            setIsDemoRunning(false);
            setRecording(false);
            captureRecordedData(); // Fix: use captureRecordedData instead of closure-captured data
            navigation.navigate('RecordedChart');
        }, 10000);
    };

    const handleDemo = () => {
        setIsDemoRunning(!isDemoRunning);
    };

    // Compute max/min/avg for the status bar
    const maxVal = sensorValues.length > 0 ? Math.max(...sensorValues) : 0;
    const minVal = sensorValues.length > 0 ? Math.min(...sensorValues) : 0;
    const avgVal = sensorValues.length > 0 ? Math.round(sensorValues.reduce((a, b) => a + b, 0) / sensorValues.length) : 0;

    return (
        <SafeAreaView style={styles.container}>
            <MotiView from={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ type: 'timing', duration: 600 }}>
                {/* Header */}
                <LinearGradient
                    colors={['#0e7490', '#1e1b4b', '#0f172a']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.header}
                >
                    <View style={styles.headerRow}>
                        <View>
                            <Text style={styles.headerTitle}>Pressure Monitor</Text>
                            <Text style={styles.headerSub}>4×4 족압 센서 실시간 시각화</Text>
                        </View>
                        <TouchableOpacity
                            onPress={handleDemo}
                            activeOpacity={0.7}
                            style={[styles.demoBtn, isDemoRunning && styles.demoBtnActive]}
                        >
                            <View style={[styles.demoDot, isDemoRunning && styles.demoDotActive]} />
                            <Text style={[styles.demoBtnText, isDemoRunning && styles.demoBtnTextActive]}>
                                {isDemoRunning ? 'LIVE' : 'Demo'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </LinearGradient>

                {/* Stats bar */}
                {sensorValues.length > 0 && (
                    <MotiView
                        from={{ opacity: 0, translateY: -10 }}
                        animate={{ opacity: 1, translateY: 0 }}
                        transition={{ type: 'timing', duration: 400 }}
                        style={styles.statsBar}
                    >
                        <View style={styles.statItem}>
                            <Text style={styles.statLabel}>최소</Text>
                            <Text style={[styles.statValue, { color: '#22d3ee' }]}>{minVal}</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statLabel}>평균</Text>
                            <Text style={[styles.statValue, { color: '#a78bfa' }]}>{avgVal}</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statLabel}>최대</Text>
                            <Text style={[styles.statValue, { color: '#f472b6' }]}>{maxVal}</Text>
                        </View>
                    </MotiView>
                )}

                {/* Controls */}
                <View style={styles.controls}>
                    <TouchableOpacity
                        onPress={() => setIs3D(!is3D)}
                        activeOpacity={0.7}
                        style={styles.controlBtn}
                    >
                        <Ionicons name={is3D ? 'cube' : 'analytics'} size={18} color="#06b6d4" />
                        <Text style={styles.controlText}>{is3D ? '3D' : '2D'}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={handleRecord}
                        disabled={isRecording}
                        activeOpacity={0.7}
                        style={[styles.controlBtn, isRecording && styles.recordingBtn]}
                    >
                        <MotiView
                            animate={{ scale: isRecording ? [1, 1.3, 1] : 1, opacity: isRecording ? [1, 0.5, 1] : 1 }}
                            transition={{ type: 'timing', duration: 1000, loop: isRecording }}
                        >
                            <Ionicons
                                name={isRecording ? 'radio-button-on' : 'ellipse'}
                                size={14}
                                color={isRecording ? '#ef4444' : '#06b6d4'}
                            />
                        </MotiView>
                        <Text style={styles.controlText}>
                            {isRecording ? '녹화중...' : '녹화'}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => setShowTable(!showTable)}
                        activeOpacity={0.7}
                        style={[styles.controlBtn, showTable && styles.activeControlBtn]}
                    >
                        <Ionicons name="grid-outline" size={18} color={showTable ? '#22d3ee' : '#06b6d4'} />
                        <Text style={styles.controlText}>표</Text>
                    </TouchableOpacity>
                </View>
            </MotiView>

            {/* Chart */}
            <MotiView
                from={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'timing', duration: 500, delay: 200 }}
                style={styles.chartContainer}
            >
                {sensorValues.length > 0 ? (
                    <ChartWebView sensorValues={sensorValues} is3D={is3D} isAllSensors={isAllSensors} />
                ) : (
                    <View style={styles.emptyChart}>
                        <Ionicons name="pulse-outline" size={48} color="#334155" />
                        <Text style={styles.emptyTitle}>데이터 없음</Text>
                        <Text style={styles.emptySubtitle}>
                            Demo 버튼을 눌러{'\n'}샘플 데이터를 생성하세요
                        </Text>
                    </View>
                )}
            </MotiView>

            {/* Data Table */}
            {showTable && sensorValues.length > 0 && (
                <MotiView
                    from={{ opacity: 0, translateY: 10 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{ type: 'spring', damping: 18 }}
                    style={styles.tableContainer}
                >
                    <FlatList
                        data={sensorValues}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        renderItem={({ item, index }) => (
                            <View style={styles.tableCell}>
                                <Text style={styles.tableCellLabel}>S{index + 1}</Text>
                                <Text style={styles.tableCellValue}>{item}</Text>
                            </View>
                        )}
                        keyExtractor={(_, i) => i.toString()}
                    />
                </MotiView>
            )}

            {/* Sensor Selector */}
            <View style={styles.selectorContainer}>
                <SensorSelector
                    currentSensor={currentSensor}
                    isAllSensors={isAllSensors}
                    onSelectSensor={(i) => {
                        setCurrentSensor(i);
                        setIsAllSensors(false);
                    }}
                    onSelectAll={() => setIsAllSensors(true)}
                />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0f172a' },
    header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    headerTitle: { fontSize: 24, fontWeight: '800', color: '#ffffff', letterSpacing: -0.5 },
    headerSub: { color: '#67e8f9', fontSize: 13, marginTop: 2, fontWeight: '500' },
    demoBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1e293b',
        borderWidth: 1,
        borderColor: '#334155',
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 8,
        gap: 6,
    },
    demoBtnActive: {
        backgroundColor: 'rgba(16,185,129,0.15)',
        borderColor: '#059669',
    },
    demoDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#475569' },
    demoDotActive: { backgroundColor: '#10b981' },
    demoBtnText: { color: '#94a3b8', fontSize: 13, fontWeight: '600' },
    demoBtnTextActive: { color: '#10b981' },
    statsBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: 16,
        marginBottom: 8,
        backgroundColor: '#1e293b',
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#334155',
        paddingVertical: 10,
        paddingHorizontal: 20,
    },
    statItem: { flex: 1, alignItems: 'center' },
    statLabel: { color: '#64748b', fontSize: 11, fontWeight: '500' },
    statValue: { fontSize: 18, fontWeight: '700', marginTop: 2 },
    statDivider: { width: 1, height: 28, backgroundColor: '#334155' },
    controls: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
    controlBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1e293b',
        borderWidth: 1,
        borderColor: '#334155',
        borderRadius: 14,
        paddingHorizontal: 16,
        paddingVertical: 10,
        gap: 8,
    },
    activeControlBtn: {
        backgroundColor: 'rgba(6,182,212,0.1)',
        borderColor: '#0e7490',
    },
    recordingBtn: {
        backgroundColor: 'rgba(239,68,68,0.1)',
        borderColor: '#991b1b',
    },
    controlText: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
    chartContainer: { flex: 1, marginHorizontal: 16, marginBottom: 8 },
    emptyChart: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#1e293b',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#334155',
    },
    emptyTitle: { color: '#475569', fontSize: 16, fontWeight: '600', marginTop: 12 },
    emptySubtitle: { color: '#334155', fontSize: 13, marginTop: 6, textAlign: 'center', lineHeight: 20 },
    tableContainer: { marginHorizontal: 16, marginBottom: 8 },
    tableCell: {
        backgroundColor: '#1e293b',
        borderWidth: 1,
        borderColor: '#334155',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 8,
        marginHorizontal: 4,
        minWidth: 52,
        alignItems: 'center',
    },
    tableCellLabel: { color: '#475569', fontSize: 10, fontWeight: '500', marginBottom: 2 },
    tableCellValue: { color: '#22d3ee', fontSize: 15, fontWeight: '700' },
    selectorContainer: { paddingBottom: 8 },
});
