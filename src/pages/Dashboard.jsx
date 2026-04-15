import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getStats } from '../api';
import { LayoutDashboard, Languages, Zap, Clock, Star, Settings, Save, Loader2 } from 'lucide-react';
import { 
  Chart as ChartJS, 
  ArcElement, 
  Tooltip, 
  Legend, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title 
} from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const Dashboard = () => {
  const { user, updatePreferences } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [prefs, setPrefs] = useState({
    defaultSourceLang: user?.defaultSourceLang || 'en',
    defaultTargetLang: user?.defaultTargetLang || 'hi',
    theme: user?.theme || 'light'
  });

  const LANGUAGES = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'Hindi' },
    { code: 'bn', name: 'Bengali' },
    { code: 'ta', name: 'Tamil' },
    { code: 'te', name: 'Telugu' },
    { code: 'mr', name: 'Marathi' },
    { code: 'gu', name: 'Gujarati' },
  ];

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const data = await getStats();
      setStats(data);
    } catch (err) {
      toast.error('Failed to load stats');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePrefs = async () => {
    const success = await updatePreferences(prefs);
    if (success) toast.success('Preferences saved');
  };

  const pieData = stats ? {
    labels: stats.targetLangStats.map(s => s._id.toUpperCase()),
    datasets: [{
      data: stats.targetLangStats.map(s => s.count),
      backgroundColor: ['#FF671F', '#046A38', '#06038D', '#FFB81C', '#E63946', '#2A9D8F'],
      borderWidth: 0,
    }]
  } : null;

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
      <div className="flex items-center space-x-4 mb-6">
        <div className="w-16 h-16 rounded-2xl orange-gradient flex items-center justify-center text-white shadow-lg">
          <LayoutDashboard size={32} />
        </div>
        <div>
          <h1 className="text-4xl font-bold text-gray-800">Hello, {user?.name.split(' ')[0]}!</h1>
          <p className="text-gray-500">Welcome to your BhashaBridge dashboard</p>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-64 space-y-4">
          <Loader2 size={48} className="text-primary animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Stats Cards */}
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: 'Total Translations', value: stats?.totalTranslations || 0, icon: <Languages />, color: 'bg-orange-50 text-orange-600' },
              { label: 'Saved Favorites', value: stats?.totalFavorites || 0, icon: <Star />, color: 'bg-yellow-50 text-yellow-600' },
              { label: 'Most Used Lang', value: stats?.targetLangStats[0]?._id.toUpperCase() || 'N/A', icon: <Zap />, color: 'bg-green-50 text-green-600' },
            ].map((card, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center text-center space-y-2"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.color}`}>
                  {card.icon}
                </div>
                <p className="text-2xl font-black text-gray-800">{card.value}</p>
                <p className="text-sm font-medium text-gray-400">{card.label}</p>
              </motion.div>
            ))}

            {/* Charts */}
            <motion.div 
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               className="md:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-gray-100 min-h-[400px]"
            >
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Clock className="text-primary" size={20} />
                Language Usage Distribution
              </h3>
              {pieData ? (
                <div className="h-64 flex justify-center">
                  <Pie data={pieData} options={{ maintainAspectRatio: false }} />
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400 italic">No data yet</div>
              )}
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100"
            >
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Zap className="text-yellow-500" size={20} />
                Activity Type
              </h3>
              <div className="space-y-4">
                {stats?.typeStats.map(type => (
                  <div key={type._id} className="space-y-1">
                    <div className="flex justify-between text-sm font-bold">
                      <span className="capitalize">{type._id}</span>
                      <span>{type.count}</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-primary h-full rounded-full" 
                        style={{ width: `${(type.count / stats.totalTranslations) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Preferences Settings */}
          <div className="lg:col-span-1 space-y-6">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 sticky top-24"
            >
              <div className="flex items-center space-x-2 mb-6">
                <Settings className="text-primary" size={24} />
                <h3 className="text-xl font-bold">Quick Settings</h3>
              </div>
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-500">Default Source Language</label>
                  <select
                    value={prefs.defaultSourceLang}
                    onChange={(e) => setPrefs({...prefs, defaultSourceLang: e.target.value})}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary transition-all"
                  >
                    {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-500">Default Target Language</label>
                  <select
                    value={prefs.defaultTargetLang}
                    onChange={(e) => setPrefs({...prefs, defaultTargetLang: e.target.value})}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary transition-all"
                  >
                    {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
                  </select>
                </div>

                <button
                  onClick={handleUpdatePrefs}
                  className="w-full orange-gradient text-white py-4 rounded-xl font-bold flex items-center justify-center space-x-2 shadow-lg hover:shadow-orange-200 transition-all active:scale-95"
                >
                  <Save size={20} />
                  <span>Save Preferences</span>
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
