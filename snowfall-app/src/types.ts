export interface Destination {
    id: number;
    name: string;
    state: string;
    temp: number;
    weather: 'Snow' | 'Cloud' | 'Sun' | 'Rain' | 'Clear';
    status: string;
    vibeScore: number;
    snowDepth: number; // Simulated based on weather
    roadCondition: 'Green' | 'Yellow' | 'Red';
    bestActivity: string;
    description: string;
    windSpeed: number;
    historicalLastSnow: string | null;
    predictedNextSnow: string | null;
    isSnowingNow: boolean;
}
