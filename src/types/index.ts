export type SensorDataPoint = [number, number, number];

export interface ChatMessage {
    id: string;
    sender: 'user' | 'bot';
    message: string;
    timestamp: number;
}

export interface NewsArticle {
    title: string;
    description: string;
    link: string;
    thumbnail?: string;
    pubDate?: string;
}

export type RootStackParamList = {
    HomeMain: undefined;
    RecordedChart: undefined;
};
