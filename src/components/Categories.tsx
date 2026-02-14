import React from 'react';
import { ScrollView, Text, TouchableOpacity } from 'react-native';
import { MotiView } from 'moti';

const CATEGORIES = [
    { name: 'all', text: '전체', emoji: '📰' },
    { name: 'business', text: '비즈니스', emoji: '💼' },
    { name: 'entertainment', text: '연예', emoji: '🎬' },
    { name: 'health', text: '건강', emoji: '💚' },
    { name: 'science', text: '과학', emoji: '🔬' },
    { name: 'sports', text: '스포츠', emoji: '⚽' },
    { name: 'technology', text: '기술', emoji: '💻' },
];

interface Props {
    category: string;
    onSelect: (category: string) => void;
}

export default function Categories({ category, onSelect }: Props) {
    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 8, paddingVertical: 12 }}
        >
            {CATEGORIES.map((c, index) => {
                const isActive = category === c.name;
                return (
                    <MotiView
                        key={c.name}
                        from={{ opacity: 0, translateX: -10 }}
                        animate={{ opacity: 1, translateX: 0 }}
                        transition={{ type: 'timing', duration: 300, delay: index * 50 }}
                    >
                        <TouchableOpacity
                            onPress={() => onSelect(c.name)}
                            activeOpacity={0.7}
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                paddingHorizontal: 16,
                                paddingVertical: 10,
                                borderRadius: 24,
                                backgroundColor: isActive ? '#0891b2' : '#1e293b',
                                borderWidth: 1,
                                borderColor: isActive ? '#22d3ee' : '#334155',
                                gap: 6,
                                shadowColor: isActive ? '#06b6d4' : 'transparent',
                                shadowOffset: { width: 0, height: 2 },
                                shadowOpacity: isActive ? 0.3 : 0,
                                shadowRadius: 6,
                                elevation: isActive ? 4 : 0,
                            }}
                        >
                            <Text style={{ fontSize: 14 }}>{c.emoji}</Text>
                            <Text
                                style={{
                                    fontSize: 13,
                                    fontWeight: isActive ? '700' : '500',
                                    color: isActive ? '#ffffff' : '#94a3b8',
                                }}
                            >
                                {c.text}
                            </Text>
                        </TouchableOpacity>
                    </MotiView>
                );
            })}
        </ScrollView>
    );
}
