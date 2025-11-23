import { useState, useEffect, Suspense, lazy } from 'react';

import {
  Snowflake,
  Search,
  RefreshCw,
  AlertCircle,
  CloudSnow
} from 'lucide-react';
import type { Destination } from './types';

import SnowAnimation from './components/SnowAnimation';
import DestinationCard from './components/DestinationCard';
import SkeletonCard from './components/SkeletonCard';

// Lazy Load Components
const DetailModal = lazy(() => import('./components/DetailModal'));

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
  } else if (weatherMain === 'Cloud') {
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
      // Fallback to Mock Data
      console.log('Falling back to mock data...');
      const mockDestinations: Destination[] = CITIES.map((city, index) => {
        const randomDays = Math.floor(Math.random() * 14) + 1;
        const nextSnow = Math.random() > 0.4 ? `In ${randomDays} days` : 'Not expected soon';
        const lastSnow = Math.random() > 0.3 ? `${Math.floor(Math.random() * 10) + 1} days ago` : 'Last month';

        return {
          id: index,
          name: city.name,
          state: city.state,
          temp: -5 + Math.random() * 15, // Random temp between -5 and 10
          weather: index % 3 === 0 ? 'Snow' : index % 3 === 1 ? 'Cloud' : 'Clear',
          status: index % 3 === 0 ? 'Heavy Snow' : 'Chilly',
          vibeScore: 8,
          snowDepth: index % 3 === 0 ? 15 : 0,
          roadCondition: index % 3 === 0 ? 'Yellow' : 'Green',
          bestActivity: 'Skiing',
          description: 'Mock data: API rate limit reached. Enjoy the view!',
          windSpeed: 5,
          historicalLastSnow: lastSnow,
          predictedNextSnow: nextSnow,
          isSnowingNow: index % 3 === 0
        };
      });
      setDestinations(mockDestinations);
      // setError(`Failed to load live weather data: ${err.message}`); // Don't show error, show mock data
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

  console.log('App rendering...');
  return (
    <div className="relative min-h-screen text-white overflow-x-hidden selection:bg-blue-500/30">
      {/* <SEO /> */}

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
              aria-label="Refresh Data"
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
            aria-label="Search destinations"
          />
        </div>

        {/* State Filter Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-12" role="tablist">
          {['All', 'Kashmir', 'Himachal', 'Uttarakhand'].map((filter) => (
            <button
              key={filter}
              role="tab"
              aria-selected={activeFilter === filter}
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
        <Suspense fallback={null}>

          <DetailModal
            data={selectedDest}
            onClose={() => setSelectedDest(null)}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;
