import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Switch, StyleSheet, Linking, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { MotiView } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import { useSensorStore } from '../stores/useSensorStore';

interface SettingItemProps {
    icon: string;
    title: string;
    subtitle?: string;
    onPress?: () => void;
    color?: string;
    rightElement?: React.ReactNode;
    delay?: number;
}

function SettingItem({ icon, title, subtitle, onPress, color = '#06b6d4', rightElement, delay = 0 }: SettingItemProps) {
    return (
        <MotiView
            from={{ opacity: 0, translateX: -12 }}
            animate={{ opacity: 1, translateX: 0 }}
            transition={{ type: 'spring', damping: 18, delay }}
        >
            <TouchableOpacity
                onPress={onPress}
                activeOpacity={0.7}
                style={styles.settingItem}
            >
                <View style={[styles.settingIcon, { backgroundColor: `${color}15` }]}>
                    <Ionicons name={icon as any} size={22} color={color} />
                </View>
                <View style={styles.settingContent}>
                    <Text style={styles.settingTitle}>{title}</Text>
                    {subtitle ? <Text style={styles.settingSubtitle}>{subtitle}</Text> : null}
                </View>
                {rightElement ?? <Ionicons name="chevron-forward" size={18} color="#334155" />}
            </TouchableOpacity>
        </MotiView>
    );
}

export default function SettingsScreen() {
    const { clearData, isConnected, deviceName } = useSensorStore();
    const [notifications, setNotifications] = useState(true);
    const [autoRecord, setAutoRecord] = useState(false);
    const [highQuality, setHighQuality] = useState(true);

    const handleClearData = () => {
        Alert.alert(
            '데이터 초기화',
            '모든 센서 데이터를 삭제하시겠습니까?',
            [
                { text: '취소', style: 'cancel' },
                {
                    text: '삭제',
                    style: 'destructive',
                    onPress: () => {
                        clearData();
                        Alert.alert('완료', '모든 데이터가 초기화되었습니다.');
                    },
                },
            ],
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient
                colors={['#1e1b4b', '#0e7490', '#0f172a']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.header}
            >
                <Text style={styles.headerTitle}>설정</Text>
                <Text style={styles.headerSub}>앱 설정 및 정보</Text>
            </LinearGradient>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Connection Section */}
                <Text style={styles.sectionTitle}>연결</Text>
                <SettingItem
                    icon="bluetooth"
                    title="블루투스 기기"
                    subtitle={isConnected ? `${deviceName} — 연결됨` : '연결된 기기 없음'}
                    color={isConnected ? '#10b981' : '#06b6d4'}
                    delay={0}
                />

                {/* Data Section */}
                <Text style={[styles.sectionTitle, { marginTop: 24 }]}>데이터</Text>
                <SettingItem
                    icon="trash-outline"
                    title="데이터 초기화"
                    subtitle="모든 센서 기록 삭제"
                    color="#ef4444"
                    onPress={handleClearData}
                    delay={50}
                />
                <SettingItem
                    icon="download-outline"
                    title="데이터 내보내기"
                    subtitle="CSV 파일로 저장"
                    color="#f59e0b"
                    delay={100}
                    onPress={() => Alert.alert('알림', '데이터 내보내기 기능은 추후 업데이트됩니다.')}
                />

                {/* Preferences Section */}
                <Text style={[styles.sectionTitle, { marginTop: 24 }]}>환경설정</Text>
                <SettingItem
                    icon="notifications-outline"
                    title="알림"
                    subtitle="푸시 알림 받기"
                    color="#8b5cf6"
                    delay={150}
                    rightElement={
                        <Switch
                            value={notifications}
                            onValueChange={setNotifications}
                            trackColor={{ false: '#334155', true: '#0e7490' }}
                            thumbColor={notifications ? '#22d3ee' : '#64748b'}
                        />
                    }
                />
                <SettingItem
                    icon="videocam-outline"
                    title="자동 녹화"
                    subtitle="연결 시 자동으로 녹화 시작"
                    color="#06b6d4"
                    delay={200}
                    rightElement={
                        <Switch
                            value={autoRecord}
                            onValueChange={setAutoRecord}
                            trackColor={{ false: '#334155', true: '#0e7490' }}
                            thumbColor={autoRecord ? '#22d3ee' : '#64748b'}
                        />
                    }
                />
                <SettingItem
                    icon="sparkles-outline"
                    title="고품질 차트"
                    subtitle="3D 차트 렌더링 품질"
                    color="#f472b6"
                    delay={250}
                    rightElement={
                        <Switch
                            value={highQuality}
                            onValueChange={setHighQuality}
                            trackColor={{ false: '#334155', true: '#0e7490' }}
                            thumbColor={highQuality ? '#22d3ee' : '#64748b'}
                        />
                    }
                />

                {/* Info Section */}
                <Text style={[styles.sectionTitle, { marginTop: 24 }]}>정보</Text>
                <SettingItem
                    icon="information-circle"
                    title="앱 정보"
                    subtitle="FP2 v1.0.0"
                    color="#06b6d4"
                    delay={300}
                />
                <SettingItem
                    icon="document-text"
                    title="오픈소스 라이선스"
                    subtitle="사용된 오픈소스 라이브러리"
                    color="#64748b"
                    delay={350}
                />

                {/* About Card */}
                <MotiView
                    from={{ opacity: 0, translateY: 15 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{ type: 'spring', damping: 18, delay: 400 }}
                >
                    <LinearGradient
                        colors={['#1e293b', '#0f172a']}
                        style={styles.aboutCard}
                    >
                        <View style={styles.aboutIconRow}>
                            <View style={styles.aboutIconCircle}>
                                <Text style={{ fontSize: 28 }}>🦶</Text>
                            </View>
                            <View style={{ marginLeft: 14 }}>
                                <Text style={styles.aboutAppName}>FP2</Text>
                                <Text style={styles.aboutVersion}>Foot Pressure Platform</Text>
                            </View>
                        </View>
                        <View style={styles.aboutDivider} />
                        <Text style={styles.aboutDescription}>
                            발바닥 4×4 압력 센서 매트릭스에서 수집한 데이터를 블루투스로 수신하여 2D/3D 차트로 실시간 시각화하는 앱입니다.{'\n\n'}GPT-4 기반 건강 상담 챗봇이 센서 데이터를 분석하여 케어 방법을 안내합니다.
                        </Text>
                        <View style={styles.techRow}>
                            {['React Native', 'Expo', 'NativeWind', 'Zustand', 'Moti'].map((tech) => (
                                <View key={tech} style={styles.techBadge}>
                                    <Text style={styles.techBadgeText}>{tech}</Text>
                                </View>
                            ))}
                        </View>
                    </LinearGradient>
                </MotiView>

                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0f172a' },
    header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20 },
    headerTitle: { fontSize: 24, fontWeight: '800', color: '#ffffff', letterSpacing: -0.5 },
    headerSub: { color: '#67e8f9', fontSize: 13, marginTop: 2, fontWeight: '500' },
    scrollView: { flex: 1, paddingHorizontal: 16, paddingTop: 8 },
    sectionTitle: {
        color: '#64748b',
        fontSize: 12,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1.5,
        marginBottom: 8,
        marginLeft: 4,
        marginTop: 4,
    },
    settingItem: {
        backgroundColor: '#1e293b',
        borderWidth: 1,
        borderColor: '#334155',
        borderRadius: 16,
        padding: 16,
        marginBottom: 10,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 2,
    },
    settingIcon: {
        width: 44,
        height: 44,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 14,
    },
    settingContent: { flex: 1 },
    settingTitle: { color: '#e2e8f0', fontSize: 15, fontWeight: '600' },
    settingSubtitle: { color: '#64748b', fontSize: 12, marginTop: 2, fontWeight: '500' },
    aboutCard: {
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#334155',
        padding: 24,
        marginTop: 20,
    },
    aboutIconRow: { flexDirection: 'row', alignItems: 'center' },
    aboutIconCircle: {
        width: 56,
        height: 56,
        borderRadius: 18,
        backgroundColor: 'rgba(6,182,212,0.1)',
        borderWidth: 1,
        borderColor: '#0e7490',
        alignItems: 'center',
        justifyContent: 'center',
    },
    aboutAppName: { fontSize: 22, fontWeight: '800', color: '#ffffff' },
    aboutVersion: { color: '#64748b', fontSize: 13, marginTop: 2 },
    aboutDivider: { height: 1, backgroundColor: '#334155', marginVertical: 16 },
    aboutDescription: { color: '#94a3b8', fontSize: 14, lineHeight: 22 },
    techRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 16 },
    techBadge: {
        backgroundColor: 'rgba(6,182,212,0.1)',
        borderWidth: 1,
        borderColor: '#0e7490',
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 4,
    },
    techBadgeText: { color: '#22d3ee', fontSize: 11, fontWeight: '600' },
});
