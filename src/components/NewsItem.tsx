import React from 'react';
import { View, Text, Image, TouchableOpacity, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NewsArticle } from '../types';

interface Props {
    article: NewsArticle;
}

export default function NewsItem({ article }: Props) {
    const { title, description, link, thumbnail, pubDate } = article;

    const cleanHtml = (text: string) =>
        text?.replace(/<[^>]*>/g, '').replace(/&[^;]+;/g, '') ?? '';

    const formatDate = (dateStr?: string) => {
        if (!dateStr) return '';
        try {
            const d = new Date(dateStr);
            return d.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
        } catch {
            return '';
        }
    };

    return (
        <TouchableOpacity
            onPress={() => Linking.openURL(link)}
            activeOpacity={0.7}
            style={{
                backgroundColor: '#1e293b',
                borderRadius: 16,
                padding: 16,
                marginBottom: 12,
                borderWidth: 1,
                borderColor: '#334155',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.15,
                shadowRadius: 8,
                elevation: 3,
            }}
        >
            <View style={{ flexDirection: 'row' }}>
                {thumbnail ? (
                    <Image
                        source={{ uri: thumbnail }}
                        style={{
                            width: 88,
                            height: 72,
                            borderRadius: 12,
                            marginRight: 14,
                            backgroundColor: '#334155',
                        }}
                        resizeMode="cover"
                    />
                ) : (
                    <View
                        style={{
                            width: 88,
                            height: 72,
                            borderRadius: 12,
                            marginRight: 14,
                            backgroundColor: '#0f172a',
                            borderWidth: 1,
                            borderColor: '#334155',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <Ionicons name="newspaper-outline" size={28} color="#475569" />
                    </View>
                )}
                <View style={{ flex: 1 }}>
                    <Text
                        numberOfLines={2}
                        style={{
                            color: '#e2e8f0',
                            fontSize: 15,
                            fontWeight: '600',
                            lineHeight: 20,
                            marginBottom: 4,
                        }}
                    >
                        {cleanHtml(title)}
                    </Text>
                    <Text
                        numberOfLines={2}
                        style={{
                            color: '#64748b',
                            fontSize: 13,
                            lineHeight: 18,
                        }}
                    >
                        {cleanHtml(description)}
                    </Text>
                </View>
            </View>
            {pubDate ? (
                <View
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        marginTop: 10,
                        gap: 4,
                    }}
                >
                    <Ionicons name="time-outline" size={12} color="#475569" />
                    <Text style={{ color: '#475569', fontSize: 11 }}>{formatDate(pubDate)}</Text>
                </View>
            ) : null}
        </TouchableOpacity>
    );
}
