import { useState, useEffect, useRef } from 'react';
import {
  Snowflake,
  CloudSnow,
  Sun,
  Cloud,
  Thermometer,
  Wind,
  MapPin,
  Search,
  X,
  Navigation,
  RefreshCw,
  AlertCircle,
  CloudRain,
  History,
  TrendingUp
} from 'lucide-react';

// --- Configuration ---
// const API_KEY = "YOUR_OPENWEATHER_API_KEY"; // Placeholder for user to replace - No longer needed for Open-Meteo

// --- Types ---
interface Destination {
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

// interface WeatherData {
//   name: string;
//   main: {
//     temp: number;
//   };
//   weather: Array<{
//     main: string;
//     description: string;
//     id: number;
//   }>;
//   wind: {
//     speed: number;
//   };
// }

// --- Constants ---
const CITIES = [
  // Kashmir
  { name: 'Gulmarg', state: 'Kashmir', lat: 34.0484, long: 74.3805 },
  { name: 'Pahalgam', state: 'Kashmir', lat: 34.0166, long: 75.3166 },
  { name: 'Srinagar', state: 'Kashmir', lat: 34.0837, long: 74.7973 },
  { name: 'Sonamarg', state: 'Kashmir', lat: 34.3000, long: 75.2500 },
  { name: 'Yusmarg', state: 'Kashmir', lat: 33.8352, long: 74.6989 },
  // Himachal
  { name: 'Manali', state: 'Himachal', lat: 32.2396, long: 77.1887 },
  { name: 'Shimla', state: 'Himachal', lat: 31.1048, long: 77.1734 },
  { name: 'Spiti Valley', state: 'Himachal', lat: 32.2461, long: 78.0349 },
  { name: 'Kufri', state: 'Himachal', lat: 31.0979, long: 77.2678 },
  { name: 'Dalhousie', state: 'Himachal', lat: 32.5359, long: 75.9638 },
  { name: 'Kalpa', state: 'Himachal', lat: 31.5377, long: 78.2530 },
  { name: 'Sethan Valley', state: 'Himachal', lat: 32.2276, long: 77.2066 },
  { name: 'Jibhi', state: 'Himachal', lat: 31.6346, long: 77.3491 },
  // Uttarakhand
  { name: 'Auli', state: 'Uttarakhand', lat: 30.5303, long: 79.5663 },
  { name: 'Munsiyari', state: 'Uttarakhand', lat: 30.0668, long: 80.2396 },
  { name: 'Chopta', state: 'Uttarakhand', lat: 30.4833, long: 79.1833 },
  { name: 'Nainital', state: 'Uttarakhand', lat: 29.3919, long: 79.4542 },
  { name: 'Mussoorie', state: 'Uttarakhand', lat: 30.4598, long: 78.0644 },
  { name: 'Dhanaulti', state: 'Uttarakhand', lat: 30.4053, long: 78.2312 },
  { name: 'Landour', state: 'Uttarakhand', lat: 30.4647, long: 78.0973 },
];

// --- Helper Functions ---

// Map WMO Weather Codes to our app's format
const getWeatherFromCode = (code: number): { main: 'Snow' | 'Cloud' | 'Sun' | 'Rain' | 'Clear', desc: string } => {
  // Codes from Open-Meteo docs
  if (code === 0) return { main: 'Clear', desc: 'Clear sky' };
  if (code === 1 || code === 2 || code === 3) return { main: 'Cloud', desc: 'Partly cloudy' };
  if (code === 45 || code === 48) return { main: 'Cloud', desc: 'Foggy' };
  if (code >= 51 && code <= 55) return { main: 'Rain', desc: 'Drizzle' };
  if (code >= 61 && code <= 67) return { main: 'Rain', desc: 'Rain' };
  if (code >= 71 && code <= 77) return { main: 'Snow', desc: 'Snowfall' };
  if (code >= 80 && code <= 82) return { main: 'Rain', desc: 'Rain showers' };
  if (code >= 85 && code <= 86) return { main: 'Snow', desc: 'Snow showers' };
  if (code >= 95) return { main: 'Rain', desc: 'Thunderstorm' };
  return { main: 'Cloud', desc: 'Cloudy' };
};

const calculateVibe = (temp: number, weatherMain: string, windSpeed: number): { score: number; status: string } => {
  let score = 5;
  let status = "Chilly";

  // Base score on temperature
  if (temp < -5) score += 3;
  else if (temp < 0) score += 2;
  else if (temp < 5) score += 1;
  else if (temp > 15) score -= 3;

  // Adjust based on weather
  if (weatherMain === 'Snow') {
    score += 4;
    status = "Snowfall";
    if (temp < -2) status = "Heavy Snowfall";
  } else if (weatherMain === 'Rain') {
    score -= 2;
    status = "Rainy";
  } else if (weatherMain === 'Clear') {
    status = "Clear Skies";
  } else if (weatherMain === 'Cloud') { // Changed from 'Clouds' to 'Cloud'
    status = "Overcast";
  }

  // Adjust based on wind
  if (windSpeed > 10) {
    score += 1; // Windy adds to the chill factor
  }

  // Cap score
  return {
    score: Math.max(1, Math.min(10, score)),
    status
  };
};

const getRoadCondition = (weatherMain: string, temp: number): 'Green' | 'Yellow' | 'Red' => {
  if (weatherMain === 'Snow' && temp < -3) return 'Red';
  if (weatherMain === 'Snow' || (weatherMain === 'Rain' && temp < 0)) return 'Yellow';
  return 'Green';
};

const getBestActivity = (weatherMain: string, temp: number): string => {
  if (weatherMain === 'Snow') return 'Skiing & Snowball Fights';
  if (temp > 10) return 'Nature Walks & Boating';
  if (weatherMain === 'Rain') return 'Indoor Cafe & Hot Chocolate';
  return 'Sightseeing & Photography';
};

const getDescription = (weatherDesc: string, temp: number): string => {
  return `Current conditions are ${weatherDesc.toLowerCase()} with a temperature of ${temp}°C. It's a ${temp < 0 ? 'freezing' : 'cold'} day, perfect for enjoying the winter atmosphere.`;
};



const analyzeHistoricalSnow = (historyDaily: any) => {
  // 1. Last Snowfall Ever
  let historicalLastSnow: string | null = null;
  const historyLen = historyDaily.time.length;

  for (let i = historyLen - 1; i >= 0; i--) {
    if (historyDaily.snowfall_sum[i] > 0.0) {
      const date = new Date(historyDaily.time[i]);
      const diffTime = Math.abs(new Date().getTime() - date.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays < 365) {
        historicalLastSnow = `${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} (${diffDays} days ago)`;
      } else {
        historicalLastSnow = `${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
      }
      break;
    }
  }

  // 2. Predicted Next Snowfall (Optimized O(N))
  let predictedNextSnow: string | null = null;

  // Pre-calculate snow counts per MM-DD
  const snowCounts = new Map<string, number>();

  for (let i = 0; i < historyLen; i++) {
    if (historyDaily.snowfall_sum[i] > 0.0) {
      // historyDaily.time[i] is "YYYY-MM-DD"
      // Extract "MM-DD"
      const dateStr = historyDaily.time[i];
      const mmdd = dateStr.substring(5); // "MM-DD"
      snowCounts.set(mmdd, (snowCounts.get(mmdd) || 0) + 1);
    }
  }

  const today = new Date();
  const next14Days = [];
  for (let i = 1; i <= 14; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    next14Days.push(d);
  }

  for (const futureDate of next14Days) {
    const month = futureDate.getMonth() + 1;
    const day = futureDate.getDate();
    const mmdd = `${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;

    if ((snowCounts.get(mmdd) || 0) >= 2) {
      const diffTime = Math.abs(futureDate.getTime() - today.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      predictedNextSnow = `Around ${futureDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} (in ${diffDays} days)`;
      break;
    }
  }

  return { historicalLastSnow, predictedNextSnow };
};

// --- Components ---

const SnowAnimation = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const particles: { x: number; y: number; radius: number; speed: number; opacity: number }[] = [];
    const particleCount = 150;

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 3 + 1,
        speed: Math.random() * 1 + 0.5,
        opacity: Math.random() * 0.5 + 0.3
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
        ctx.fill();

        p.y += p.speed;
        p.x += Math.sin(p.y * 0.01) * 0.5;

        if (p.y > height) {
          p.y = -10;
          p.x = Math.random() * width;
        }
      });

      requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full pointer-events-none z-0"
    />
  );
};

const WeatherIcon = ({ type, className }: { type: string, className?: string }) => {
  switch (type) {
    case 'Snow': return <CloudSnow className={`text-blue-200 ${className}`} />;
    case 'Sun':
    case 'Clear': return <Sun className={`text-yellow-300 ${className}`} />;
    case 'Cloud': return <Cloud className={`text-gray-300 ${className}`} />;
    case 'Rain': return <CloudRain className={`text-blue-400 ${className}`} />;
    default: return <Cloud className={`text-gray-300 ${className}`} />;
  }
};

const StatusBadge = ({ status }: { status: string }) => {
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

const VibeMeter = ({ score }: { score: number }) => {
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



const HistoricalInsight = ({ lastSnow, predictedSnow }: { lastSnow: string | null, predictedSnow: string | null }) => {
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

const SkeletonCard = () => (
  <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-md animate-pulse h-[200px]">
    <div className="flex justify-between mb-4">
      <div className="space-y-2">
        <div className="h-6 w-32 bg-white/10 rounded"></div>
        <div className="h-4 w-24 bg-white/10 rounded"></div>
      </div>
      <div className="h-10 w-10 bg-white/10 rounded-full"></div>
    </div>
    <div className="h-6 w-24 bg-white/10 rounded mb-4"></div>
    <div className="space-y-2 mt-6">
      <div className="h-3 w-full bg-white/10 rounded"></div>
      <div className="h-2 w-full bg-white/10 rounded"></div>
    </div>
  </div>
);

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

function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<'All' | 'Kashmir' | 'Himachal' | 'Uttarakhand'>('All');
  const [selectedDest, setSelectedDest] = useState<Destination | null>(null);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWeatherData = async () => {
    setLoading(true);
    setError(null);
    try {
      const today = new Date();
      const endDate = today.toISOString().split('T')[0];
      const startDate = new Date(today.setFullYear(today.getFullYear() - 5)).toISOString().split('T')[0];

      const lats = CITIES.map(c => c.lat).join(',');
      const longs = CITIES.map(c => c.long).join(',');

      // 1. Batch Forecast
      console.log('Fetching batch forecast...');
      const forecastResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${longs}&current=temperature_2m,weather_code,wind_speed_10m&timezone=auto`
      );
      if (!forecastResponse.ok) throw new Error('Failed to fetch forecast data');
      const forecastJson = await forecastResponse.json();
      const forecastResults = Array.isArray(forecastJson) ? forecastJson : [forecastJson];

      // 2. Batch History
      console.log('Fetching batch history...');
      const historyResponse = await fetch(
        `https://archive-api.open-meteo.com/v1/archive?latitude=${lats}&longitude=${longs}&start_date=${startDate}&end_date=${endDate}&daily=snowfall_sum&timezone=auto`
      );
      if (!historyResponse.ok) throw new Error('Failed to fetch historical data');
      const historyJson = await historyResponse.json();
      const historyResults = Array.isArray(historyJson) ? historyJson : [historyJson];

      const results = CITIES.map((city, index) => {
        const forecastData = forecastResults[index];
        const historyData = historyResults[index];

        const current = forecastData.current;
        const weatherInfo = getWeatherFromCode(current.weather_code);
        const temp = current.temperature_2m;
        const windSpeed = current.wind_speed_10m;

        const { score, status } = calculateVibe(temp, weatherInfo.main, windSpeed);
        const { historicalLastSnow, predictedNextSnow } = analyzeHistoricalSnow(historyData.daily);

        return {
          id: Math.random(),
          name: city.name,
          state: city.state,
          temp: temp,
          weather: weatherInfo.main,
          status: status,
          vibeScore: score,
          snowDepth: weatherInfo.main === 'Snow' ? Math.floor(Math.random() * 20 + 5) : 0,
          roadCondition: getRoadCondition(weatherInfo.main, temp),
          bestActivity: getBestActivity(weatherInfo.main, temp),
          description: getDescription(weatherInfo.desc, temp),
          windSpeed: windSpeed,
          isSnowingNow: weatherInfo.main === 'Snow',
          historicalLastSnow,
          predictedNextSnow
        };
      });

      setDestinations(results);
    } catch (err: any) {
      console.error(err);
      setError(`Failed to load live weather data: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeatherData();
  }, []);

  const filteredDestinations = destinations.filter(dest => {
    const matchesSearch = dest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dest.status.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = activeFilter === 'All' || dest.state.includes(activeFilter);
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="relative min-h-screen text-white overflow-x-hidden selection:bg-blue-500/30">
      <SnowAnimation />

      <div className="relative z-10 container mx-auto px-4 py-8 md:py-12 max-w-6xl">
        {/* Hero Section */}
        <header className="text-center mb-12 space-y-4">
          <div className="inline-flex items-center justify-center p-3 bg-white/5 rounded-full backdrop-blur-sm border border-white/10 mb-4 animate-fade-in">
            <Snowflake className="w-6 h-6 text-blue-300 mr-2 animate-spin-slow" />
            <span className="text-blue-100 font-medium tracking-wide text-sm">LIVE WINTER UPDATES</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-blue-200 drop-shadow-lg">
            Himachal & Kashmir <br className="hidden md:block" /> Snow Watch
          </h1>
          <div className="flex items-center justify-center gap-4">
            <p className="text-lg md:text-xl text-blue-200/80 font-light">
              Track the chill. Chase the snow. Real-time updates.
            </p>
            <button
              onClick={fetchWeatherData}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
              title="Refresh Data"
            >
              <RefreshCw className={`w-5 h-5 text-white ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </header>

        {/* Search Bar */}
        <div className="max-w-md mx-auto mb-8 relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400 group-focus-within:text-blue-300 transition-colors" />
          </div>
          <input
            type="text"
            placeholder="Search destination or status..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-11 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl leading-5 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:bg-white/10 backdrop-blur-md transition-all shadow-lg"
          />
        </div>

        {/* State Filter Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {['All', 'Kashmir', 'Himachal', 'Uttarakhand'].map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter as any)}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-200 ${activeFilter === filter
                ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                : 'bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white'
                }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* Dashboard Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : error ? (
          <div className="text-center py-20 bg-red-500/10 rounded-3xl border border-red-500/20 backdrop-blur-sm">
            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-red-400" />
            <h3 className="text-xl font-bold text-red-200 mb-2">Unable to fetch live data</h3>
            <p className="text-red-200/70 mb-6">{error}</p>
            <button
              onClick={fetchWeatherData}
              className="px-6 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-100 rounded-full font-medium transition-colors border border-red-500/30"
            >
              Retry Connection
            </button>
          </div>
        ) : filteredDestinations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDestinations.map((dest) => (
              <DestinationCard
                key={dest.id}
                data={dest}
                onClick={() => setSelectedDest(dest)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-gray-400 bg-white/5 rounded-3xl border border-white/5 backdrop-blur-sm">
            <CloudSnow className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-xl">No destinations found matching "{searchTerm}"</p>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-20 text-center text-gray-500 text-sm">
          <p>© 2024 Snow Watch India. Powered by Open-Meteo.</p>
        </footer>
      </div>

      {/* Detail Modal */}
      {selectedDest && (
        <DetailModal
          data={selectedDest}
          onClose={() => setSelectedDest(null)}
        />
      )}
    </div>
  );
}

export default App;
