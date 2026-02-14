import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MotiView } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import ChartWebView from '../components/ChartWebView';
import SensorSelector from '../components/SensorSelector';
import { useSensorStore } from '../stores/useSensorStore';

export default function RecordedChartScreen() {
    const { recordedData } = useSensorStore();
    const [currentSensor, setCurrentSensor] = useState(0);
    const [is3D, setIs3D] = useState(true);
    const [isAllSensors, setIsAllSensors] = useState(false);
    const [sensorValues, setSensorValues] = useState<number[]>([]);

    // Memoize the safe data to fix infinite re-render loop
    const safeData = useMemo(
        () => recordedData ?? Array.from({ length: 16 }, () => []),
        [recordedData],
    );

    useEffect(() => {
        if (safeData.length > 0) {
            if (isAllSensors) {
                const flat = safeData.flat().slice(-16);
                setSensorValues(flat.map((d) => d?.[2] ?? 0));
            } else {
                const sd = safeData[currentSensor];
                if (sd) setSensorValues(sd.slice(-10).map((d) => d?.[2] ?? 0));
            }
        }
    }, [safeData, currentSensor, isAllSensors]);

    // Stats
    const maxVal = sensorValues.length > 0 ? Math.max(...sensorValues) : 0;
    const minVal = sensorValues.length > 0 ? Math.min(...sensorValues) : 0;
    const avgVal = sensorValues.length > 0 ? Math.round(sensorValues.reduce((a, b) => a + b, 0) / sensorValues.length) : 0;

    const hasData = sensorValues.length > 0;

    return (
        <View style={styles.container}>
            {/* Header */}
            <LinearGradient
                colors={['#1e1b4b', '#0e7490', '#0f172a']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.header}
            >
                <Text style={styles.headerTitle}>녹화 데이터</Text>
                <Text style={styles.headerSub}>
                    {hasData ? `${sensorValues.length}개 데이터 포인트` : '데이터 없음'}
                </Text>
            </LinearGradient>

            {/* Stats */}
            {hasData && (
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

            {/* Toggle */}
            <View style={styles.toggleRow}>
                <TouchableOpacity
                    onPress={() => setIs3D(!is3D)}
                    activeOpacity={0.7}
                    style={styles.toggleBtn}
                >
                    <Ionicons name={is3D ? 'cube' : 'analytics'} size={18} color="#06b6d4" />
                    <Text style={styles.toggleText}>{is3D ? '3D' : '2D'}</Text>
                </TouchableOpacity>
            </View>

            {/* Chart */}
            <MotiView
                from={{ opacity: 0, translateY: 20 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{ type: 'spring', damping: 18 }}
                style={styles.chartContainer}
            >
                {hasData ? (
                    <ChartWebView sensorValues={sensorValues} is3D={is3D} isAllSensors={isAllSensors} />
                ) : (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="albums-outline" size={48} color="#334155" />
                        <Text style={styles.emptyTitle}>녹화 데이터 없음</Text>
                        <Text style={styles.emptySubtitle}>
                            홈 또는 연결 화면에서{'\n'}녹화를 시작하세요
                        </Text>
                    </View>
                )}
            </MotiView>

            {/* Data Table */}
            {hasData && (
                <MotiView
                    from={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ type: 'timing', duration: 400, delay: 200 }}
                >
                    <FlatList
                        data={sensorValues}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 8 }}
                        renderItem={({ item, index }) => (
                            <MotiView
                                from={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ type: 'spring', damping: 15, delay: index * 40 }}
                            >
                                <View style={styles.tableCell}>
                                    <Text style={styles.tableCellLabel}>S{index + 1}</Text>
                                    <Text style={styles.tableCellValue}>{item}</Text>
                                </View>
                            </MotiView>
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
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0f172a' },
    header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16 },
    headerTitle: { fontSize: 22, fontWeight: '800', color: '#ffffff' },
    headerSub: { color: '#67e8f9', fontSize: 13, marginTop: 2, fontWeight: '500' },
    statsBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: 16,
        marginVertical: 8,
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
    toggleRow: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 4 },
    toggleBtn: {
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
    toggleText: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
    chartContainer: { flex: 1, margin: 16 },
    emptyContainer: {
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
    selectorContainer: { paddingVertical: 12 },
});
