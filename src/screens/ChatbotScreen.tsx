import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { MotiView } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import type { ChatMessage } from '../types';

const API_KEY = 'YOUR_OPENAI_API_KEY';
const API_URL = 'https://api.openai.com/v1/chat/completions';
const PERSONA =
    '당신은 발바닥 건강 전문가 헬스풋입니다. 유머가 넘치고 친절한 성격의 챗봇입니다. 족압센서로 받은 데이터로 질병가능성을 판별해주고 케어법을 알려주며 항상 즐겁게 대화합니다.';

// Demo responses for when API key is not set
const DEMO_RESPONSES = [
    '안녕하세요! 족압 데이터에서 약간 내측 아치가 낮게 나오고 있어요. 평발 경향이 있을 수 있습니다. 아치 서포트 인솔을 추천드려요!',
    '오! 그 데이터 보니까 힐 부분 압력이 좀 높네요. 오래 서 계셨나요? 카프 스트레칭을 추천드립니다! 🏋️',
    '좋은 질문이에요! 족압 분포가 균일할수록 건강한 발이에요. 지금 데이터는 전방부에 살짝 집중되어 있네요. 걷기 운동을 해보실래요? 🚶',
    '발바닥 통증은 족저근막염일 수 있어요! 아침에 일어나자마자 발이 아프다면 특히 주의하세요. 공 굴리기 마사지 추천! ⚽',
    '센서 데이터가 아주 좋아 보여요! 👏 양쪽 발 모두 잘 균형잡혀 있네요. 현재 운동 습관 그대로 유지하시면 됩니다!',
    '흠... 분석하면 외측 부분에 압력이 집중되어 있어요. 신발 바깥쪽이 빨리 닳지 않나요? O자형 다리 교정 운동을 알려드릴까요? 🤸',
];

export default function ChatbotScreen() {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [userInput, setUserInput] = useState('');
    const [loading, setLoading] = useState(false);
    const flatListRef = useRef<FlatList>(null);
    const hasSentInitial = useRef(false);
    const demoResponseIndex = useRef(0);

    const addMessage = useCallback((sender: 'user' | 'bot', message: string) => {
        setMessages((prev) => [
            ...prev,
            { id: `${Date.now()}-${Math.random()}`, sender, message, timestamp: Date.now() },
        ]);
    }, []);

    const sendMessage = useCallback(
        async (text: string) => {
            if (!text.trim() || loading) return;
            addMessage('user', text.trim());
            setUserInput('');
            setLoading(true);

            // Check if using demo mode (no real API key)
            if (API_KEY === 'YOUR_OPENAI_API_KEY') {
                // Demo mode — respond with predefined answers after a short delay
                await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 1500));
                const response = DEMO_RESPONSES[demoResponseIndex.current % DEMO_RESPONSES.length];
                demoResponseIndex.current += 1;
                addMessage('bot', response);
                setLoading(false);
                return;
            }

            try {
                const res = await fetch(API_URL, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${API_KEY}`,
                    },
                    body: JSON.stringify({
                        model: 'gpt-4',
                        messages: [
                            { role: 'system', content: PERSONA },
                            ...messages.map((m) => ({
                                role: m.sender === 'user' ? 'user' : ('assistant' as const),
                                content: m.message,
                            })),
                            { role: 'user', content: text.trim() },
                        ],
                        max_tokens: 1024,
                        temperature: 1,
                        frequency_penalty: 0.5,
                        presence_penalty: 0.5,
                    }),
                });
                const data = await res.json();
                const reply = data.choices?.[0]?.message?.content || '응답을 받지 못했습니다.';
                addMessage('bot', reply);
            } catch {
                addMessage('bot', '네트워크 오류가 발생했습니다. 다시 시도해주세요.');
            } finally {
                setLoading(false);
            }
        },
        [loading, messages, addMessage],
    );

    useEffect(() => {
        if (!hasSentInitial.current) {
            hasSentInitial.current = true;
            addMessage(
                'bot',
                '안녕하세요! 발바닥 건강 전문가 헬스풋입니다.\n\n족압 데이터나 발 건강에 대해 궁금한 점을 물어보세요!',
            );
        }
    }, [addMessage]);

    const renderMessage = ({ item }: { item: ChatMessage }) => {
        const isUser = item.sender === 'user';
        return (
            <MotiView
                from={{ opacity: 0, translateY: 12, scale: 0.95 }}
                animate={{ opacity: 1, translateY: 0, scale: 1 }}
                transition={{ type: 'spring', damping: 18 }}
                style={[styles.messageRow, isUser ? styles.messageRowUser : styles.messageRowBot]}
            >
                {!isUser && (
                    <View style={styles.botAvatar}>
                        <Text style={styles.botAvatarText}></Text>
                    </View>
                )}
                <View style={{ flex: 1 }}>
                    {!isUser && <Text style={styles.botName}>헬스풋</Text>}
                    <View
                        style={[
                            styles.messageBubble,
                            isUser ? styles.userBubble : styles.botBubble,
                        ]}
                    >
                        <Text style={[styles.messageText, isUser ? styles.userText : styles.botText]}>
                            {item.message}
                        </Text>
                    </View>
                    <Text style={[styles.timeText, isUser && styles.timeTextUser]}>
                        {new Date(item.timestamp).toLocaleTimeString('ko-KR', {
                            hour: '2-digit',
                            minute: '2-digit',
                        })}
                    </Text>
                </View>
            </MotiView>
        );
    };

    // Quick question chips
    const quickQuestions = [
        '족압 데이터 분석해줘',
        '평발인지 확인해줘',
        '발바닥 스트레칭 알려줘',
    ];

    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient
                colors={['#1e1b4b', '#0e7490', '#0f172a']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.header}
            >
                <View style={styles.headerRow}>
                    <View style={styles.headerBotIcon}>
                        <Text style={{ fontSize: 24 }}></Text>
                    </View>
                    <View>
                        <Text style={styles.headerTitle}>건강 상담</Text>
                        <Text style={styles.headerSub}>
                            {API_KEY === 'YOUR_OPENAI_API_KEY' ? '데모 모드' : 'GPT-4 기반'} 족압 건강 챗봇
                        </Text>
                    </View>
                </View>
            </LinearGradient>

            <FlatList
                ref={flatListRef}
                data={messages}
                renderItem={renderMessage}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.messageList}
                onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                ListFooterComponent={
                    messages.length === 1 ? (
                        <View style={styles.quickContainer}>
                            <Text style={styles.quickTitle}>빠른 질문</Text>
                            {quickQuestions.map((q, idx) => (
                                <MotiView
                                    key={q}
                                    from={{ opacity: 0, translateX: -20 }}
                                    animate={{ opacity: 1, translateX: 0 }}
                                    transition={{ type: 'timing', duration: 300, delay: 200 + idx * 100 }}
                                >
                                    <TouchableOpacity
                                        onPress={() => sendMessage(q)}
                                        activeOpacity={0.7}
                                        style={styles.quickChip}
                                    >
                                        <Ionicons name="chatbubble-outline" size={14} color="#06b6d4" />
                                        <Text style={styles.quickChipText}>{q}</Text>
                                    </TouchableOpacity>
                                </MotiView>
                            ))}
                        </View>
                    ) : null
                }
            />

            {loading && (
                <View style={styles.typingContainer}>
                    <View style={styles.typingDots}>
                        {[0, 1, 2].map((i) => (
                            <MotiView
                                key={i}
                                from={{ opacity: 0.3, translateY: 0 }}
                                animate={{ opacity: 1, translateY: -4 }}
                                transition={{
                                    type: 'timing',
                                    duration: 400,
                                    delay: i * 150,
                                    loop: true,
                                    repeatReverse: true,
                                }}
                                style={styles.dot}
                            />
                        ))}
                    </View>
                    <Text style={styles.typingText}>헬스풋이 답변 중...</Text>
                </View>
            )}

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <View style={styles.inputBar}>
                    <TextInput
                        value={userInput}
                        onChangeText={setUserInput}
                        placeholder="메시지를 입력하세요"
                        placeholderTextColor="#334155"
                        onSubmitEditing={() => sendMessage(userInput)}
                        style={styles.textInput}
                        multiline
                        maxLength={500}
                    />
                    <TouchableOpacity
                        onPress={() => sendMessage(userInput)}
                        disabled={loading || !userInput.trim()}
                        activeOpacity={0.7}
                    >
                        <LinearGradient
                            colors={
                                userInput.trim()
                                    ? ['#0891b2', '#6d28d9']
                                    : ['#1e293b', '#1e293b']
                            }
                            style={styles.sendBtn}
                        >
                            <Ionicons
                                name="send"
                                size={18}
                                color={userInput.trim() ? '#fff' : '#475569'}
                            />
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0f172a' },
    header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20 },
    headerRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    headerBotIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: 'rgba(255,255,255,0.1)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: { fontSize: 22, fontWeight: '800', color: '#ffffff' },
    headerSub: { color: '#67e8f9', fontSize: 13, marginTop: 1, fontWeight: '500' },
    messageList: { padding: 16, paddingBottom: 8 },
    messageRow: { marginBottom: 16, flexDirection: 'row', gap: 10 },
    messageRowUser: { justifyContent: 'flex-end' },
    messageRowBot: { justifyContent: 'flex-start' },
    botAvatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#1e293b',
        borderWidth: 1,
        borderColor: '#334155',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 18,
    },
    botAvatarText: { fontSize: 18 },
    botName: { color: '#64748b', fontSize: 12, marginBottom: 4, marginLeft: 4, fontWeight: '500' },
    messageBubble: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 12, maxWidth: '85%' },
    userBubble: {
        backgroundColor: '#0891b2',
        borderBottomRightRadius: 6,
        alignSelf: 'flex-end',
        shadowColor: '#0891b2',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 3,
    },
    botBubble: {
        backgroundColor: '#1e293b',
        borderWidth: 1,
        borderColor: '#334155',
        borderBottomLeftRadius: 6,
        alignSelf: 'flex-start',
    },
    messageText: { fontSize: 14, lineHeight: 21 },
    userText: { color: '#ffffff' },
    botText: { color: '#e2e8f0' },
    timeText: { color: '#475569', fontSize: 11, marginTop: 4, marginLeft: 4 },
    timeTextUser: { textAlign: 'right', marginRight: 4 },
    quickContainer: { marginTop: 8, gap: 8 },
    quickTitle: { color: '#64748b', fontSize: 12, fontWeight: '600', marginBottom: 4, marginLeft: 4 },
    quickChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1e293b',
        borderWidth: 1,
        borderColor: '#334155',
        borderRadius: 16,
        paddingHorizontal: 14,
        paddingVertical: 10,
        gap: 8,
    },
    quickChipText: { color: '#94a3b8', fontSize: 13, fontWeight: '500' },
    typingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingBottom: 8,
        gap: 10,
    },
    typingDots: { flexDirection: 'row', gap: 4 },
    dot: {
        width: 7,
        height: 7,
        borderRadius: 3.5,
        backgroundColor: '#06b6d4',
    },
    typingText: { color: '#475569', fontSize: 13 },
    inputBar: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#1e293b',
        borderTopWidth: 1,
        borderTopColor: '#334155',
        gap: 10,
    },
    textInput: {
        flex: 1,
        backgroundColor: '#0f172a',
        borderWidth: 1,
        borderColor: '#334155',
        borderRadius: 20,
        paddingHorizontal: 18,
        paddingVertical: 12,
        color: '#e2e8f0',
        fontSize: 14,
        maxHeight: 100,
    },
    sendBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
