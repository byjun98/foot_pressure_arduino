import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { MotiView } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import { useSensorStore } from '../stores/useSensorStore';
import type { SensorDataPoint } from '../types';

export default function BluetoothScreen() {
    const navigation = useNavigation<any>();
    const { addData, isRecording, setRecording, captureRecordedData, isConnected, setConnected, deviceName, setDeviceName } =
        useSensorStore();
    const [isRunning, setIsRunning] = useState(false);
    const [manualData, setManualData] = useState('');
    const [dataCount, setDataCount] = useState(0);
    const [signalStrength, setSignalStrength] = useState(0);

    useEffect(() => {
        let interval: ReturnType<typeof setInterval>;
        if (isRunning) {
            interval = setInterval(() => {
                const fakeData: SensorDataPoint[] = Array.from(
                    { length: 16 },
                    (_, i) => [Math.floor(i / 4), i % 4, Math.floor(Math.random() * 100)],
                );
                addData(fakeData);
                setDataCount((c) => c + 1);
                setSignalStrength(Math.floor(Math.random() * 40) + 60);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isRunning, addData]);

    const handleConnect = () => {
        if (isConnected) {
            setConnected(false);
            setDeviceName(null);
            setIsRunning(false);
            Alert.alert('연결 해제', '블루투스 기기 연결이 해제되었습니다.');
        } else {
            // Simulate BLE connection
            setConnected(true);
            setDeviceName('FP2-Sensor-01');
            Alert.alert('연결 완료', 'FP2-Sensor-01에 연결되었습니다.');
        }
    };

    const handleRecord = () => {
        setRecording(true);
        setIsRunning(true);

        setTimeout(() => {
            setIsRunning(false);
            setRecording(false);
            captureRecordedData();
            navigation.navigate('Home', { screen: 'RecordedChart' });
        }, 10000);
    };

    const handleManualData = () => {
        try {
            const parsed = JSON.parse(manualData);
            if (!Array.isArray(parsed) || parsed.length !== 16) {
                Alert.alert('형식 오류', '16개의 숫자 배열을 입력하세요.\n예: [10,20,30,...,160]');
                return;
            }
            const formatted: SensorDataPoint[] = parsed.map((v: number, i: number) => [
                Math.floor(i / 4), i % 4, v,
            ]);
            addData(formatted);
            setManualData('');
            Alert.alert('완료', '데이터가 추가되었습니다.');
        } catch {
            Alert.alert('파싱 오류', 'JSON 배열 형식으로 입력하세요.');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient
                colors={['#1e1b4b', '#0e7490', '#0f172a']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.header}
            >
                <Text style={styles.headerTitle}>BLE 연결</Text>
                <Text style={styles.headerSub}>블루투스 센서 데이터 수신</Text>
            </LinearGradient>

            <View style={styles.content}>
                {/* Connection Card */}
                <MotiView
                    from={{ opacity: 0, translateY: 20 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{ type: 'spring', damping: 18 }}
                >
                    <View style={styles.card}>
                        <View style={styles.connectionHeader}>
                            <View style={styles.iconCircle}>
                                <Ionicons
                                    name={isConnected ? 'bluetooth' : 'bluetooth-outline'}
                                    size={28}
                                    color={isConnected ? '#22d3ee' : '#475569'}
                                />
                            </View>
                            <View style={{ flex: 1, marginLeft: 14 }}>
                                <Text style={styles.connectionTitle}>
                                    {isConnected ? deviceName : '기기 없음'}
                                </Text>
                                <Text style={styles.connectionStatus}>
                                    {isConnected ? '연결됨' : '연결 해제'}
                                </Text>
                            </View>
                            <TouchableOpacity
                                onPress={handleConnect}
                                activeOpacity={0.7}
                                style={[styles.connectBtn, isConnected && styles.disconnectBtn]}
                            >
                                <Text style={[styles.connectBtnText, isConnected && styles.disconnectBtnText]}>
                                    {isConnected ? '해제' : '연결'}
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {isConnected && (
                            <MotiView
                                from={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' as any }}
                                transition={{ type: 'timing', duration: 300 }}
                            >
                                <View style={styles.signalBar}>
                                    <Ionicons name="wifi" size={14} color="#10b981" />
                                    <View style={styles.signalTrack}>
                                        <MotiView
                                            animate={{ width: `${signalStrength}%` as any }}
                                            transition={{ type: 'timing', duration: 500 }}
                                            style={styles.signalFill}
                                        />
                                    </View>
                                    <Text style={styles.signalText}>{signalStrength}%</Text>
                                </View>
                            </MotiView>
                        )}
                    </View>
                </MotiView>

                {/* Status & Controls Card */}
                <MotiView
                    from={{ opacity: 0, translateY: 20 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{ type: 'spring', damping: 18, delay: 100 }}
                >
                    <View style={styles.card}>
                        <View style={styles.statusRow}>
                            <MotiView
                                animate={{
                                    scale: isRunning ? [1, 1.3, 1] : 1,
                                    opacity: isRunning ? [1, 0.5, 1] : 1,
                                }}
                                transition={{ type: 'timing', duration: 1200, loop: isRunning }}
                            >
                                <View style={[styles.statusDot, isRunning && styles.statusDotActive]} />
                            </MotiView>
                            <Text style={styles.statusText}>
                                {isRunning ? '데이터 수신 중' : '대기'}
                            </Text>
                        </View>

                        <View style={styles.statsRow}>
                            <View style={styles.statBox}>
                                <Text style={styles.statBoxLabel}>수신 프레임</Text>
                                <Text style={styles.statBoxValue}>{dataCount}</Text>
                            </View>
                            <View style={styles.statBox}>
                                <Text style={styles.statBoxLabel}>간격</Text>
                                <Text style={styles.statBoxValue}>1초</Text>
                            </View>
                            <View style={styles.statBox}>
                                <Text style={styles.statBoxLabel}>모드</Text>
                                <Text style={styles.statBoxValue}>Mock</Text>
                            </View>
                        </View>

                        <View style={styles.btnRow}>
                            <TouchableOpacity
                                onPress={() => setIsRunning(!isRunning)}
                                activeOpacity={0.7}
                                style={[styles.actionBtn, isRunning ? styles.stopBtn : styles.startBtn]}
                            >
                                <Ionicons name={isRunning ? 'pause' : 'play'} size={18} color={isRunning ? '#f87171' : '#22d3ee'} />
                                <Text style={[styles.actionBtnText, isRunning ? styles.stopBtnText : styles.startBtnText]}>
                                    {isRunning ? '정지' : '시작'}
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={handleRecord}
                                disabled={isRecording}
                                activeOpacity={0.7}
                                style={[styles.actionBtn, styles.recordBtn, isRecording && { opacity: 0.6 }]}
                            >
                                <MotiView
                                    animate={{
                                        scale: isRecording ? [1, 1.4, 1] : 1,
                                    }}
                                    transition={{ type: 'timing', duration: 1000, loop: isRecording }}
                                >
                                    <Ionicons name="radio-button-on" size={14} color={isRecording ? '#ef4444' : '#94a3b8'} />
                                </MotiView>
                                <Text style={styles.recordBtnText}>
                                    {isRecording ? '녹화중 (10s)' : '10초 녹화'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </MotiView>

                {/* Manual Input */}
                <MotiView
                    from={{ opacity: 0, translateY: 20 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{ type: 'spring', damping: 18, delay: 200 }}
                >
                    <View style={styles.card}>
                        <View style={styles.inputHeader}>
                            <Ionicons name="create-outline" size={20} color="#a78bfa" />
                            <Text style={styles.inputTitle}>수동 데이터 입력</Text>
                        </View>
                        <Text style={styles.inputHint}>16개의 숫자를 JSON 배열로 입력</Text>
                        <TextInput
                            value={manualData}
                            onChangeText={setManualData}
                            placeholder="[10, 20, 30, ...]"
                            placeholderTextColor="#334155"
                            style={styles.textInput}
                        />
                        <TouchableOpacity
                            onPress={handleManualData}
                            activeOpacity={0.7}
                            style={styles.submitBtn}
                        >
                            <LinearGradient
                                colors={['#0891b2', '#6d28d9']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.submitGradient}
                            >
                                <Ionicons name="add-circle-outline" size={18} color="#fff" />
                                <Text style={styles.submitBtnText}>추가</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </MotiView>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0f172a' },
    header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20 },
    headerTitle: { fontSize: 24, fontWeight: '800', color: '#ffffff', letterSpacing: -0.5 },
    headerSub: { color: '#67e8f9', fontSize: 13, marginTop: 2, fontWeight: '500' },
    content: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },
    card: {
        backgroundColor: '#1e293b',
        borderWidth: 1,
        borderColor: '#334155',
        borderRadius: 20,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 4,
    },
    connectionHeader: { flexDirection: 'row', alignItems: 'center' },
    iconCircle: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: '#0f172a',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#334155',
    },
    connectionTitle: { color: '#e2e8f0', fontSize: 16, fontWeight: '700' },
    connectionStatus: { color: '#64748b', fontSize: 13, marginTop: 2 },
    connectBtn: {
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 14,
        backgroundColor: 'rgba(6,182,212,0.15)',
        borderWidth: 1,
        borderColor: '#0e7490',
    },
    disconnectBtn: {
        backgroundColor: 'rgba(239,68,68,0.1)',
        borderColor: '#991b1b',
    },
    connectBtnText: { color: '#22d3ee', fontSize: 13, fontWeight: '700' },
    disconnectBtnText: { color: '#f87171' },
    signalBar: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 16,
        gap: 8,
    },
    signalTrack: {
        flex: 1,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#0f172a',
        overflow: 'hidden',
    },
    signalFill: {
        height: 6,
        borderRadius: 3,
        backgroundColor: '#10b981',
    },
    signalText: { color: '#10b981', fontSize: 12, fontWeight: '600', width: 36, textAlign: 'right' },
    statusRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 10 },
    statusDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#475569' },
    statusDotActive: { backgroundColor: '#10b981' },
    statusText: { color: '#e2e8f0', fontSize: 15, fontWeight: '600' },
    statsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
    statBox: {
        flex: 1,
        backgroundColor: '#0f172a',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#334155',
        padding: 12,
        alignItems: 'center',
    },
    statBoxLabel: { color: '#64748b', fontSize: 11, fontWeight: '500' },
    statBoxValue: { color: '#e2e8f0', fontSize: 18, fontWeight: '700', marginTop: 4 },
    btnRow: { flexDirection: 'row', gap: 10 },
    actionBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 14,
        paddingVertical: 14,
        gap: 8,
    },
    startBtn: { backgroundColor: 'rgba(6,182,212,0.12)', borderWidth: 1, borderColor: '#0e7490' },
    stopBtn: { backgroundColor: 'rgba(239,68,68,0.12)', borderWidth: 1, borderColor: '#991b1b' },
    actionBtnText: { fontWeight: '700', fontSize: 14 },
    startBtnText: { color: '#22d3ee' },
    stopBtnText: { color: '#f87171' },
    recordBtn: { backgroundColor: '#0f172a', borderWidth: 1, borderColor: '#334155' },
    recordBtnText: { color: '#cbd5e1', fontWeight: '600', fontSize: 13 },
    inputHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
    inputTitle: { color: '#e2e8f0', fontSize: 16, fontWeight: '700' },
    inputHint: { color: '#475569', fontSize: 12, marginBottom: 12, marginLeft: 28 },
    textInput: {
        backgroundColor: '#0f172a',
        borderWidth: 1,
        borderColor: '#334155',
        borderRadius: 14,
        paddingHorizontal: 16,
        paddingVertical: 14,
        color: '#e2e8f0',
        fontSize: 14,
        marginBottom: 12,
    },
    submitBtn: { borderRadius: 14, overflow: 'hidden' },
    submitGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        gap: 8,
    },
    submitBtnText: { color: '#ffffff', fontWeight: '700', fontSize: 14 },
});
