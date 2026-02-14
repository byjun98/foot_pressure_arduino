import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { View, Platform, StyleSheet } from 'react-native';
import { MotiView } from 'moti';
import HomeScreen from '../screens/HomeScreen';
import RecordedChartScreen from '../screens/RecordedChartScreen';
import BluetoothScreen from '../screens/BluetoothScreen';
import ChatbotScreen from '../screens/ChatbotScreen';
import NewsScreen from '../screens/NewsScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();
const HomeStack = createStackNavigator();

function HomeStackNavigator() {
    return (
        <HomeStack.Navigator
            screenOptions={{
                headerStyle: {
                    backgroundColor: '#0f172a',
                    elevation: 0,
                    borderBottomWidth: 0,
                },
                headerTintColor: '#e2e8f0',
                headerTitleStyle: { fontWeight: '700', fontSize: 17 },
            }}
        >
            <HomeStack.Screen name="HomeMain" component={HomeScreen} options={{ headerShown: false }} />
            <HomeStack.Screen
                name="RecordedChart"
                component={RecordedChartScreen}
                options={{ title: '녹화 데이터', headerShown: false }}
            />
        </HomeStack.Navigator>
    );
}

type TabIconName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_CONFIG: Record<string, { label: string; icon: TabIconName; iconFocused: TabIconName }> = {
    Home: { label: '센서', icon: 'analytics-outline', iconFocused: 'analytics' },
    Bluetooth: { label: '연결', icon: 'bluetooth-outline', iconFocused: 'bluetooth' },
    Chatbot: { label: '상담', icon: 'chatbubbles-outline', iconFocused: 'chatbubbles' },
    News: { label: '뉴스', icon: 'newspaper-outline', iconFocused: 'newspaper' },
    Settings: { label: '설정', icon: 'settings-outline', iconFocused: 'settings' },
};

// Platform-aware tab bar style — web uses boxShadow instead of shadow* props
const tabBarStyle = Platform.select({
    web: {
        backgroundColor: '#0f172a',
        borderTopColor: '#1e293b',
        borderTopWidth: 1,
        height: 70,
        paddingBottom: 12,
        paddingTop: 8,
    },
    default: {
        backgroundColor: '#0f172a',
        borderTopColor: '#1e293b',
        borderTopWidth: 1,
        height: 70,
        paddingBottom: 12,
        paddingTop: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.15,
        shadowRadius: 16,
        elevation: 20,
    },
});

export default function AppNavigator() {
    return (
        <Tab.Navigator
            screenOptions={({ route }: { route: { name: string } }) => ({
                headerShown: false,
                tabBarStyle,
                tabBarActiveTintColor: '#22d3ee',
                tabBarInactiveTintColor: '#475569',
                tabBarLabelStyle: { fontSize: 11, fontWeight: '600' as const, letterSpacing: 0.2 },
                tabBarLabel: TAB_CONFIG[route.name]?.label ?? route.name,
                tabBarIcon: ({ focused, color, size }: { focused: boolean; color: string; size: number }) => {
                    const cfg = TAB_CONFIG[route.name];
                    const name = focused ? cfg?.iconFocused : cfg?.icon;
                    return (
                        <View style={styles.tabIconContainer}>
                            {focused && (
                                <MotiView
                                    from={{ opacity: 0, scale: 0.5 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ type: 'spring', damping: 12 }}
                                    style={styles.activeIndicator}
                                />
                            )}
                            <Ionicons name={name ?? 'ellipse'} size={22} color={color} />
                        </View>
                    );
                },
            })}
        >
            <Tab.Screen name="Home" component={HomeStackNavigator} />
            <Tab.Screen name="Bluetooth" component={BluetoothScreen} />
            <Tab.Screen name="Chatbot" component={ChatbotScreen} />
            <Tab.Screen name="News" component={NewsScreen} />
            <Tab.Screen name="Settings" component={SettingsScreen} />
        </Tab.Navigator>
    );
}

const styles = StyleSheet.create({
    tabIconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 36,
        height: 28,
    },
    activeIndicator: {
        position: 'absolute',
        top: -4,
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#22d3ee',
    },
});

