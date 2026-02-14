import React, { useRef, useEffect, useCallback, useState } from 'react';
import { View, Text, ActivityIndicator, Platform } from 'react-native';

// Only import WebView on native platforms
let WebView: any = null;
if (Platform.OS !== 'web') {
    WebView = require('react-native-webview').WebView;
}

interface Props {
    sensorValues: number[];
    is3D: boolean;
    isAllSensors: boolean;
}

const CHART_HTML = `<!DOCTYPE html>
<html><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body,#main{width:100%;height:100%;background:#0f172a;overflow:hidden}
</style>
<script src="https://cdn.jsdelivr.net/npm/echarts@5.5.0/dist/echarts.min.js"><\/script>
<script src="https://cdn.jsdelivr.net/npm/echarts-gl@2.0.9/dist/echarts-gl.min.js"><\/script>
</head><body><div id="main"></div></body></html>`;

export default function ChartWebView({ sensorValues, is3D, isAllSensors }: Props) {
    const webViewRef = useRef<any>(null);
    const iframeRef = useRef<HTMLIFrameElement | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const build2DOption = useCallback(() => {
        const ts = Array.from({ length: sensorValues.length }, (_, i) => `${i + 1}`);
        return {
            backgroundColor: '#0f172a',
            tooltip: {
                trigger: 'axis',
                backgroundColor: 'rgba(15,23,42,0.95)',
                borderColor: '#334155',
                textStyle: { color: '#e2e8f0', fontSize: 12 },
            },
            grid: { left: 48, right: 16, top: 24, bottom: 32 },
            xAxis: {
                type: 'category',
                data: ts,
                axisLine: { lineStyle: { color: '#334155' } },
                axisLabel: { color: '#64748b', fontSize: 11 },
                axisTick: { show: false },
            },
            yAxis: {
                type: 'value',
                axisLine: { show: false },
                axisLabel: { color: '#64748b', fontSize: 11 },
                splitLine: { lineStyle: { color: '#1e293b', type: 'dashed' } },
            },
            series: [
                {
                    data: sensorValues,
                    type: 'line',
                    smooth: 0.4,
                    symbol: 'circle',
                    symbolSize: 6,
                    lineStyle: {
                        color: {
                            type: 'linear',
                            x: 0, y: 0, x2: 1, y2: 0,
                            colorStops: [
                                { offset: 0, color: '#06b6d4' },
                                { offset: 1, color: '#8b5cf6' },
                            ],
                        },
                        width: 3,
                        shadowColor: 'rgba(6,182,212,0.3)',
                        shadowBlur: 10,
                        shadowOffsetY: 4,
                    },
                    areaStyle: {
                        color: {
                            type: 'linear',
                            x: 0, y: 0, x2: 0, y2: 1,
                            colorStops: [
                                { offset: 0, color: 'rgba(6,182,212,0.35)' },
                                { offset: 0.5, color: 'rgba(139,92,246,0.12)' },
                                { offset: 1, color: 'rgba(6,182,212,0.02)' },
                            ],
                        },
                    },
                    itemStyle: {
                        color: '#06b6d4',
                        borderColor: '#0f172a',
                        borderWidth: 2,
                    },
                    emphasis: {
                        itemStyle: {
                            color: '#22d3ee',
                            borderColor: '#06b6d4',
                            borderWidth: 3,
                            shadowColor: 'rgba(6,182,212,0.5)',
                            shadowBlur: 12,
                        },
                    },
                    animationDuration: 800,
                    animationEasing: 'cubicOut',
                },
            ],
        };
    }, [sensorValues]);

    const build3DOption = useCallback(() => {
        const fd = isAllSensors
            ? sensorValues.map((v, i) => ({ value: [i % 4, Math.floor(i / 4), v] }))
            : sensorValues.map((v, i) => ({ value: [i + 1, 1, v] }));

        return {
            backgroundColor: '#0f172a',
            tooltip: {
                backgroundColor: 'rgba(15,23,42,0.95)',
                borderColor: '#334155',
                textStyle: { color: '#e2e8f0' },
            },
            visualMap: {
                show: true,
                max: 120,
                inRange: {
                    color: [
                        '#0e7490', '#06b6d4', '#22d3ee', '#67e8f9',
                        '#a78bfa', '#8b5cf6', '#c084fc',
                        '#fbbf24', '#f59e0b', '#ef4444',
                    ],
                },
                textStyle: { color: '#64748b' },
                right: 10,
                top: 'center',
            },
            xAxis3D: {
                type: 'category',
                data: ['X1', 'X2', 'X3', 'X4'],
                axisLabel: { color: '#64748b' },
                axisLine: { lineStyle: { color: '#334155' } },
            },
            yAxis3D: {
                type: 'category',
                data: ['Y1', 'Y2', 'Y3', 'Y4'],
                axisLabel: { color: '#64748b' },
                axisLine: { lineStyle: { color: '#334155' } },
            },
            zAxis3D: {
                type: 'value',
                axisLabel: { color: '#64748b' },
                axisLine: { lineStyle: { color: '#334155' } },
            },
            grid3D: {
                boxWidth: 80,
                boxDepth: 40,
                environment: '#0f172a',
                viewControl: { alpha: 30, beta: 40, distance: 150, autoRotate: true, autoRotateSpeed: 3 },
                light: {
                    main: { intensity: 1.2, shadow: true, shadowQuality: 'high' },
                    ambient: { intensity: 0.4 },
                },
                postEffect: { enable: true, bloom: { enable: true, intensity: 0.1 } },
            },
            series: [{
                type: 'bar3D',
                data: fd,
                shading: 'lambert',
                label: { show: false },
                emphasis: {
                    label: { show: true, textStyle: { color: '#fff', fontSize: 12 } },
                    itemStyle: { color: '#22d3ee' },
                },
                animationDurationUpdate: 500,
            }],
        };
    }, [sensorValues, isAllSensors]);

    const getInjectionScript = useCallback(() => {
        const opt = JSON.stringify(is3D ? build3DOption() : build2DOption());
        return `
      (function(){
        var el=document.getElementById('main');
        if(!el)return;
        if(window.__c){echarts.dispose(el);}
        window.__c=echarts.init(el);
        window.__c.setOption(${opt});
      })();true;`;
    }, [is3D, build2DOption, build3DOption]);

    // Native: inject via WebView ref
    useEffect(() => {
        if (Platform.OS !== 'web' && webViewRef.current && sensorValues.length > 0) {
            webViewRef.current.injectJavaScript(getInjectionScript());
        }
    }, [sensorValues, is3D, isAllSensors, getInjectionScript]);

    // Web: inject via iframe contentWindow
    useEffect(() => {
        if (Platform.OS === 'web' && iframeRef.current && sensorValues.length > 0) {
            try {
                const iframeWindow = iframeRef.current.contentWindow;
                if (iframeWindow) {
                    const script = getInjectionScript();
                    // Wait a tick to ensure echarts is loaded
                    setTimeout(() => {
                        try {
                            const fn = new (iframeWindow as any).Function(script);
                            fn();
                        } catch {
                            // echarts may not be loaded yet in iframe
                        }
                    }, 100);
                }
            } catch {
                // cross-origin or iframe not ready
            }
        }
    }, [sensorValues, is3D, isAllSensors, getInjectionScript]);

    const containerStyle = {
        flex: 1,
        borderRadius: 20,
        overflow: 'hidden' as const,
        borderWidth: 1,
        borderColor: '#1e293b',
        backgroundColor: '#0f172a',
        ...(Platform.OS !== 'web' ? {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 16,
            elevation: 8,
        } : {}),
    };

    // Web: use iframe with srcdoc
    if (Platform.OS === 'web') {
        return (
            <View style={containerStyle}>
                {isLoading && (
                    <View
                        style={{
                            position: 'absolute',
                            zIndex: 10,
                            width: '100%',
                            height: '100%',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: '#0f172a',
                        }}
                    >
                        <ActivityIndicator size="large" color="#06b6d4" />
                        <Text style={{ color: '#475569', marginTop: 12, fontSize: 13 }}>
                            차트 로딩 중...
                        </Text>
                    </View>
                )}
                <iframe
                    ref={iframeRef as any}
                    srcDoc={CHART_HTML}
                    onLoad={() => setIsLoading(false)}
                    style={{
                        flex: 1,
                        width: '100%',
                        height: '100%',
                        border: 'none',
                        backgroundColor: '#0f172a',
                    }}
                />
            </View>
        );
    }

    // Native: use react-native-webview
    return (
        <View style={containerStyle}>
            {isLoading && (
                <View
                    style={{
                        position: 'absolute',
                        zIndex: 10,
                        width: '100%',
                        height: '100%',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: '#0f172a',
                    }}
                >
                    <ActivityIndicator size="large" color="#06b6d4" />
                    <Text style={{ color: '#475569', marginTop: 12, fontSize: 13 }}>
                        차트 로딩 중...
                    </Text>
                </View>
            )}
            {WebView && (
                <WebView
                    ref={webViewRef}
                    originWhitelist={['*']}
                    source={{ html: CHART_HTML }}
                    javaScriptEnabled
                    scrollEnabled={false}
                    onLoad={() => setIsLoading(false)}
                    style={{ flex: 1, backgroundColor: '#0f172a' }}
                />
            )}
        </View>
    );
}
