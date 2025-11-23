import { Navigation, MapPin, TrendingUp } from 'lucide-react';
import type { Destination } from '../types';
import { WeatherIcon, StatusBadge, VibeMeter } from './Shared';

const DestinationCard = ({ data, onClick }: { data: Destination; onClick: () => void }) => {
    return (
        <div
            onClick={onClick}
            className="group relative bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-5 backdrop-blur-md transition-all duration-300 cursor-pointer hover:scale-[1.02] hover:shadow-xl hover:shadow-blue-900/20 overflow-hidden"
        >
            <div className="absolute top-0 right-0 p-4 opacity-50 group-hover:opacity-100 transition-opacity">
                <Navigation className="w-5 h-5 text-white/50" />
            </div>

            <div className="flex items-start justify-between mb-4">
                <div>
                    <h3 className="text-xl font-bold text-white mb-1">{data.name}</h3>
                    <p className="text-sm text-blue-200 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {data.state}
                    </p>
                </div>
                <div className="flex flex-col items-end">
                    <WeatherIcon type={data.weather} className="w-8 h-8 mb-1" />
                    <span className="text-2xl font-bold text-white">{Math.round(data.temp)}°C</span>
                </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
                <StatusBadge status={data.status} />
            </div>

            {/* Historical Prediction on Card */}
            <div className="mb-4 p-2 bg-blue-900/20 rounded-lg border border-blue-500/10">
                <div className="flex items-center gap-2 text-xs text-blue-200 mb-1">
                    <TrendingUp className="w-3 h-3" />
                    <span className="uppercase tracking-wide opacity-70">Next Likely Snow</span>
                </div>
                <div className="text-sm font-medium text-white">
                    {data.predictedNextSnow || 'No data available'}
                </div>
            </div>

            <VibeMeter score={data.vibeScore} />
        </div>
    );
};

export default DestinationCard;
