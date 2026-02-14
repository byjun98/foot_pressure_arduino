import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { MotiView } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import axios from 'axios';
import Categories from '../components/Categories';
import NewsItem from '../components/NewsItem';
import type { NewsArticle } from '../types';

const CLIENT_ID = 'YOUR_NAVER_CLIENT_ID';
const CLIENT_SECRET = 'YOUR_NAVER_CLIENT_SECRET';

// Demo news data for when API keys are not set
const DEMO_NEWS: NewsArticle[] = [
    {
        title: '발바닥 통증, 족저근막염인가요? 전문가가 알려주는 자가진단법',
        description: '아침에 일어나서 첫 발을 디딜 때 발꿈치 통증이 있다면 족저근막염을 의심해볼 수 있습니다. 전문가가 알려주는 자가진단법과 예방법을 소개합니다.',
        link: 'https://example.com/health-1',
        pubDate: new Date().toISOString(),
    },
    {
        title: '올바른 걸음걸이와 족압 분포의 관계 — 최신 연구 결과',
        description: '족압 센서를 활용한 보행 분석 결과, 올바른 걸음걸이가 무릎과 허리 건강에 미치는 영향이 밝혀졌습니다.',
        link: 'https://example.com/health-2',
        pubDate: new Date(Date.now() - 86400000).toISOString(),
    },
    {
        title: '평발 교정, 인솔만으로 충분할까? 정형외과 전문의 인터뷰',
        description: '평발 교정에 맞춤 인솔이 효과적이지만, 심한 경우 추가적인 치료가 필요할 수 있습니다. 전문의의 조언을 들어봅니다.',
        link: 'https://example.com/health-3',
        pubDate: new Date(Date.now() - 172800000).toISOString(),
    },
    {
        title: '스마트 인솔 기술 발전 — 실시간 족압 모니터링 시대',
        description: 'IoT와 BLE 기술을 활용한 스마트 인솔이 실시간으로 족압 데이터를 수집하고 건강 관리에 활용되고 있습니다.',
        link: 'https://example.com/health-4',
        pubDate: new Date(Date.now() - 259200000).toISOString(),
    },
    {
        title: '당뇨 환자의 발 건강 관리 — 족압 불균형 주의보',
        description: '당뇨 환자는 말초신경병증으로 인해 족압 불균형을 인지하기 어려워 궤양이 발생할 수 있습니다. 정기적인 족압 검사가 권장됩니다.',
        link: 'https://example.com/health-5',
        pubDate: new Date(Date.now() - 345600000).toISOString(),
    },
    {
        title: '아이들의 올바른 보행 발달을 위한 족압 분석의 중요성',
        description: '성장기 아이들의 보행 패턴을 족압 분석을 통해 모니터링하면 조기에 보행 이상을 발견할 수 있습니다.',
        link: 'https://example.com/health-6',
        pubDate: new Date(Date.now() - 432000000).toISOString(),
    },
];

export default function NewsScreen() {
    const [category, setCategory] = useState('all');
    const [articles, setArticles] = useState<NewsArticle[] | null>(null);
    const [loading, setLoading] = useState(false);
    const [isDemo, setIsDemo] = useState(false);

    const onSelect = useCallback((cat: string) => setCategory(cat), []);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);

            // Check if using demo mode
            if (CLIENT_ID === 'YOUR_NAVER_CLIENT_ID') {
                setIsDemo(true);
                // Simulate loading
                await new Promise((resolve) => setTimeout(resolve, 600));
                setArticles(DEMO_NEWS);
                setLoading(false);
                return;
            }

            try {
                const query = category === 'all' ? '건강' : category;
                const res = await axios.get(
                    `https://openapi.naver.com/v1/search/news.json?query=${encodeURIComponent(query)}&display=10&start=1&sort=sim`,
                    {
                        headers: {
                            'X-Naver-Client-Id': CLIENT_ID,
                            'X-Naver-Client-Secret': CLIENT_SECRET,
                        },
                    },
                );
                setArticles(res.data.items);
            } catch (e) {
                console.error('뉴스 로딩 실패:', e);
                // Fallback to demo data on error
                setIsDemo(true);
                setArticles(DEMO_NEWS);
            }
            setLoading(false);
        };
        fetchData();
    }, [category]);

    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient
                colors={['#1e1b4b', '#0e7490', '#0f172a']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.header}
            >
                <View style={styles.headerRow}>
                    <View>
                        <Text style={styles.headerTitle}>건강 뉴스</Text>
                        <Text style={styles.headerSub}>
                            {isDemo ? '📌 데모 데이터' : '카테고리별 최신 뉴스'}
                        </Text>
                    </View>
                    {isDemo && (
                        <View style={styles.demoBadge}>
                            <Text style={styles.demoBadgeText}>DEMO</Text>
                        </View>
                    )}
                </View>
            </LinearGradient>

            <Categories category={category} onSelect={onSelect} />

            {loading ? (
                <View style={styles.loadingContainer}>
                    <MotiView
                        from={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', damping: 15 }}
                    >
                        <ActivityIndicator size="large" color="#06b6d4" />
                        <Text style={styles.loadingText}>뉴스 로딩 중...</Text>
                    </MotiView>
                </View>
            ) : (
                <FlatList
                    data={articles}
                    renderItem={({ item, index }) => (
                        <MotiView
                            from={{ opacity: 0, translateY: 20 }}
                            animate={{ opacity: 1, translateY: 0 }}
                            transition={{ type: 'spring', damping: 18, delay: index * 80 }}
                        >
                            <NewsItem article={item} />
                        </MotiView>
                    )}
                    keyExtractor={(item) => item.link}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Ionicons name="newspaper-outline" size={48} color="#334155" />
                            <Text style={styles.emptyText}>뉴스가 없습니다</Text>
                        </View>
                    }
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0f172a' },
    header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20 },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    headerTitle: { fontSize: 24, fontWeight: '800', color: '#ffffff', letterSpacing: -0.5 },
    headerSub: { color: '#67e8f9', fontSize: 13, marginTop: 2, fontWeight: '500' },
    demoBadge: {
        backgroundColor: 'rgba(251,191,36,0.15)',
        borderWidth: 1,
        borderColor: '#92400e',
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 4,
    },
    demoBadgeText: { color: '#fbbf24', fontSize: 11, fontWeight: '800', letterSpacing: 1 },
    loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    loadingText: { color: '#475569', marginTop: 12, fontSize: 13 },
    listContent: { padding: 16 },
    emptyContainer: { alignItems: 'center', marginTop: 60 },
    emptyText: { color: '#475569', textAlign: 'center', marginTop: 12, fontSize: 14 },
});
