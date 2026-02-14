import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { MotiView } from 'moti';

interface Props {
    currentSensor: number;
    isAllSensors: boolean;
    onSelectSensor: (index: number) => void;
    onSelectAll: () => void;
}

const SENSORS = Array.from({ length: 16 }, (_, i) => i);

export default function SensorSelector({
    currentSensor,
    isAllSensors,
    onSelectSensor,
    onSelectAll,
}: Props) {
    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 8, paddingVertical: 4 }}
        >
            <MotiView
                from={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', damping: 15 }}
            >
                <TouchableOpacity
                    onPress={onSelectAll}
                    activeOpacity={0.7}
                    style={{
                        paddingHorizontal: 18,
                        paddingVertical: 10,
                        borderRadius: 24,
                        backgroundColor: isAllSensors ? '#06b6d4' : '#1e293b',
                        borderWidth: 1,
                        borderColor: isAllSensors ? '#22d3ee' : '#334155',
                        shadowColor: isAllSensors ? '#06b6d4' : 'transparent',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: isAllSensors ? 0.4 : 0,
                        shadowRadius: 8,
                        elevation: isAllSensors ? 6 : 0,
                    }}
                >
                    <Text
                        style={{
                            color: isAllSensors ? '#ffffff' : '#94a3b8',
                            fontSize: 13,
                            fontWeight: '700',
                            letterSpacing: 1,
                        }}
                    >
                        ALL
                    </Text>
                </TouchableOpacity>
            </MotiView>

            {SENSORS.map((i) => {
                const isActive = !isAllSensors && currentSensor === i;
                return (
                    <MotiView
                        key={i}
                        from={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: 'spring', damping: 15, delay: i * 30 }}
                    >
                        <TouchableOpacity
                            onPress={() => onSelectSensor(i)}
                            activeOpacity={0.7}
                            style={{
                                paddingHorizontal: 14,
                                paddingVertical: 10,
                                borderRadius: 24,
                                minWidth: 44,
                                alignItems: 'center',
                                backgroundColor: isActive ? '#06b6d4' : '#1e293b',
                                borderWidth: 1,
                                borderColor: isActive ? '#22d3ee' : '#334155',
                                shadowColor: isActive ? '#06b6d4' : 'transparent',
                                shadowOffset: { width: 0, height: 2 },
                                shadowOpacity: isActive ? 0.4 : 0,
                                shadowRadius: 8,
                                elevation: isActive ? 6 : 0,
                            }}
                        >
                            <Text
                                style={{
                                    color: isActive ? '#ffffff' : '#94a3b8',
                                    fontSize: 13,
                                    fontWeight: isActive ? '700' : '500',
                                }}
                            >
                                {i + 1}
                            </Text>
                        </TouchableOpacity>
                    </MotiView>
                );
            })}
        </ScrollView>
    );
}
