import { CloudSnow, Sun, Cloud, CloudRain, History } from 'lucide-react';

export const WeatherIcon = ({ type, className }: { type: string, className?: string }) => {
    switch (type) {
        case 'Snow': return <CloudSnow className={`text-blue-200 ${className}`} />;
        case 'Sun':
        case 'Clear': return <Sun className={`text-yellow-300 ${className}`} />;
        case 'Cloud': return <Cloud className={`text-gray-300 ${className}`} />;
        case 'Rain': return <CloudRain className={`text-blue-400 ${className}`} />;
        default: return <Cloud className={`text-gray-300 ${className}`} />;
    }
};

export const StatusBadge = ({ status }: { status: string }) => {
    let colorClass = 'bg-gray-500/30 text-gray-200 border-gray-500/50';
    let animateClass = '';

    if (status.includes('Snow')) {
        colorClass = 'bg-blue-500/30 text-blue-100 border-blue-400/50';
        animateClass = 'animate-pulse';
    } else if (status.includes('Rain')) {
        colorClass = 'bg-cyan-500/30 text-cyan-100 border-cyan-400/50';
    } else if (status === 'Blocked' || status === 'Red') {
        colorClass = 'bg-red-500/30 text-red-100 border-red-400/50';
    } else if (status === 'Clear Roads' || status === 'Green' || status === 'Clear Skies') {
        colorClass = 'bg-green-500/30 text-green-100 border-green-400/50';
    }

    return (
        <span className={`px-3 py-1 rounded-full text-xs font-medium border backdrop-blur-sm ${colorClass} ${animateClass}`}>
            {status}
        </span>
    );
};

export const VibeMeter = ({ score }: { score: number }) => {
    return (
        <div className="mt-3">
            <div className="flex justify-between text-xs text-gray-300 mb-1">
                <span>Winter Vibe</span>
                <span>{score}/10</span>
            </div>
            <div className="w-full bg-gray-700/50 rounded-full h-2 overflow-hidden">
                <div
                    className="bg-gradient-to-r from-blue-400 to-purple-400 h-full rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${score * 10}%` }}
                />
            </div>
        </div>
    );
};

export const HistoricalInsight = ({ lastSnow, predictedSnow }: { lastSnow: string | null, predictedSnow: string | null }) => {
    const isRecent = lastSnow && lastSnow.includes('days ago') && parseInt(lastSnow.split('(')[1]) < 7;

    return (
        <div className="mt-4 p-4 bg-gradient-to-r from-blue-900/20 to-purple-900/20 rounded-xl border border-white/10">
            <h4 className="text-sm font-semibold text-blue-200 mb-3 flex items-center gap-2">
                <History className="w-4 h-4" /> Historical Context (5-Year Analysis)
            </h4>

            <div className="flex items-center justify-between text-xs relative">
                {/* Connecting Line */}
                <div className="absolute top-1/2 left-10 right-10 h-0.5 bg-white/10 -z-10"></div>

                {/* Last Snow */}
                <div className="flex flex-col items-center gap-1 z-10">
                    <div className={`w-2 h-2 rounded-full ${isRecent ? 'bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.5)]' : 'bg-blue-400'}`}></div>
                    <span className="text-gray-400 text-[10px] uppercase tracking-wider">Last Snow</span>
                    <span className={`font-medium ${isRecent ? 'text-green-300' : 'text-white'}`}>
                        {lastSnow || 'N/A'}
                    </span>
                </div>

                {/* Today */}
                <div className="flex flex-col items-center gap-1 z-10">
                    <div className="w-3 h-3 rounded-full bg-white animate-pulse"></div>
                    <span className="text-white font-bold">Today</span>
                </div>

                {/* Predicted */}
                <div className="flex flex-col items-center gap-1 z-10">
                    <div className="w-2 h-2 rounded-full bg-purple-400"></div>
                    <span className="text-gray-400 text-[10px] uppercase tracking-wider">Prediction</span>
                    <span className="text-purple-200 font-medium">{predictedSnow || 'Unknown'}</span>
                </div>
            </div>
        </div>
    );
};
