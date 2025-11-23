import { X, Thermometer, Wind, CloudSnow } from 'lucide-react';
import type { Destination } from '../types';
import { HistoricalInsight } from './Shared';

const DetailModal = ({ data, onClose }: { data: Destination; onClose: () => void }) => {
    if (!data) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />
            <div className="relative bg-[#0f172a]/90 border border-white/20 rounded-3xl p-6 w-full max-w-md shadow-2xl backdrop-blur-xl transform transition-all animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                    aria-label="Close Details"
                >
                    <X className="w-6 h-6" />
                </button>

                <div className="text-center mb-6">
                    <h2 className="text-3xl font-bold text-white mb-2">{data.name}</h2>
                    <p className="text-blue-200">{data.state}</p>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-white/5 rounded-xl p-4 text-center border border-white/5">
                        <Thermometer className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-white">{Math.round(data.temp)}°C</div>
                        <div className="text-xs text-gray-400">Temperature</div>
                    </div>
                    <div className="bg-white/5 rounded-xl p-4 text-center border border-white/5">
                        <Wind className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-white">{data.windSpeed} km/h</div>
                        <div className="text-xs text-gray-400">Wind Speed</div>
                    </div>
                </div>

                <div className="space-y-4 mb-6">
                    <div className="space-y-4 mb-6">
                        <HistoricalInsight lastSnow={data.historicalLastSnow} predictedSnow={data.predictedNextSnow} />

                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5">
                            <span className="text-gray-300 text-sm">Road Condition</span>
                            <span className={`text-sm font-bold px-3 py-1 rounded-full ${data.roadCondition === 'Green' ? 'bg-green-500/20 text-green-300' :
                                data.roadCondition === 'Yellow' ? 'bg-yellow-500/20 text-yellow-300' :
                                    'bg-red-500/20 text-red-300'
                                }`}>
                                {data.roadCondition === 'Green' ? 'Open' :
                                    data.roadCondition === 'Yellow' ? 'Caution' : 'Blocked'}
                            </span>
                        </div>

                        <div className="p-4 bg-gradient-to-br from-blue-900/30 to-purple-900/30 rounded-xl border border-white/10">
                            <h4 className="text-sm font-semibold text-blue-200 mb-2 flex items-center gap-2">
                                <CloudSnow className="w-4 h-4" /> Today's Vibe
                            </h4>
                            <p className="text-white/90 text-sm leading-relaxed">
                                {data.description}
                            </p>
                        </div>

                        <div className="p-3 bg-white/5 rounded-lg border border-white/5">
                            <div className="text-xs text-gray-400 mb-1 uppercase tracking-wider">Best Activity</div>
                            <div className="text-white font-medium">{data.bestActivity}</div>
                        </div>
                    </div>

                    <button
                        onClick={onClose}
                        className="w-full py-3 bg-white text-slate-900 rounded-xl font-bold hover:bg-blue-50 transition-colors"
                    >
                        Close Details
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DetailModal;
