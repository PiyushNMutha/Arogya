import React, { useEffect, useState } from 'react';
import { Heart, Moon, Flame, Footprints, Sparkles, Watch, RefreshCw, Check, Smartphone, X } from 'lucide-react';
import { HealthData } from '../types';
import { HeartRateChart, SleepChart } from '../components/HealthCharts';
import { generateDailyWellness } from '../services/gemini';
import ReactMarkdown from 'react-markdown';

interface Props {
  data: HealthData;
  isDarkMode?: boolean;
  onSync: (provider: string) => Promise<void>;
}

const Dashboard: React.FC<Props> = ({ data, isDarkMode, onSync }) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [syncingProvider, setSyncingProvider] = useState<string | null>(null);

  const fetchInsight = async () => {
    setLoading(true);
    const result = await generateDailyWellness(data);
    setInsight(result);
    setLoading(false);
  };

  const handleSyncClick = async (provider: string) => {
    if (syncingProvider) return; // Prevent multiple syncs
    setSyncingProvider(provider);
    await onSync(provider);
    setSyncingProvider(null);
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Namaste, Alex</h1>
          <p className="text-slate-500 dark:text-slate-400">Arogya is analyzing your patterns for today.</p>
        </div>
        <div className="flex items-center gap-3">
            {/* Sync Button */}
            <button
                onClick={() => setShowSyncModal(true)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-all ${
                    data.deviceConnected 
                    ? 'bg-white dark:bg-slate-900 border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-400' 
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-teal-300'
                }`}
            >
                {data.deviceConnected ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span className="text-sm font-medium">{data.deviceConnected}</span>
                      <span className="text-xs opacity-60 ml-1">({data.lastSync})</span>
                    </>
                ) : (
                    <>
                      <Watch className="w-4 h-4" />
                      <span className="text-sm font-medium">Connect Device</span>
                    </>
                )}
            </button>

            <button
            onClick={fetchInsight}
            disabled={loading}
            className="flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50 shadow-sm shadow-indigo-200 dark:shadow-none"
            >
            <Sparkles className="w-4 h-4" />
            <span>{loading ? 'Connecting Patterns...' : 'Ask Arogya'}</span>
            </button>
        </div>
      </div>

      {/* AI Insight Card */}
      {insight && (
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 p-6 rounded-2xl border border-indigo-100 dark:border-indigo-800 shadow-sm animate-fade-in">
          <div className="flex items-start gap-4">
            <div className="p-2 bg-indigo-100 dark:bg-indigo-900/50 rounded-lg text-indigo-600 dark:text-indigo-400 mt-1">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="prose prose-sm max-w-none text-slate-700 dark:text-slate-300 dark:prose-invert">
               <ReactMarkdown>{insight}</ReactMarkdown>
            </div>
          </div>
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          icon={Heart} 
          label="Resting Heart Rate" 
          value={`${data.restingHeartRate} bpm`} 
          trend="-2 bpm" 
          trendUp={false} // good
          color="text-red-500 dark:text-red-400"
          bg="bg-red-50 dark:bg-red-900/20"
        />
        <MetricCard 
          icon={Moon} 
          label="Sleep Duration" 
          value={`${data.lastSleepDuration} hrs`} 
          trend={data.deviceConnected ? "Synced" : "+45 min"} 
          trendUp={true} // good
          color="text-indigo-500 dark:text-indigo-400"
          bg="bg-indigo-50 dark:bg-indigo-900/20"
        />
        <MetricCard 
          icon={Footprints} 
          label="Steps" 
          value={data.steps.toLocaleString()} 
          trend={data.deviceConnected ? "Auto-updated" : "On track"} 
          trendUp={true} 
          color="text-emerald-500 dark:text-emerald-400"
          bg="bg-emerald-50 dark:bg-emerald-900/20"
        />
        <MetricCard 
          icon={Flame} 
          label="Calories" 
          value={data.caloriesBurned.toLocaleString()} 
          trend="Daily Goal: 2400" 
          trendUp={true} 
          color="text-orange-500 dark:text-orange-400"
          bg="bg-orange-50 dark:bg-orange-900/20"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors duration-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-slate-900 dark:text-white">Heart Rate Trends</h3>
            <span className="text-xs font-medium text-slate-400 bg-slate-50 dark:bg-slate-800 px-2 py-1 rounded-full">Last 24 Hours</span>
          </div>
          <HeartRateChart data={data} isDarkMode={isDarkMode} />
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors duration-200">
           <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-slate-900 dark:text-white">Sleep Quality</h3>
            <span className="text-xs font-medium text-slate-400 bg-slate-50 dark:bg-slate-800 px-2 py-1 rounded-full">Last 7 Days</span>
          </div>
          <SleepChart data={data} isDarkMode={isDarkMode} />
        </div>
      </div>

      {/* Sync Modal */}
      {showSyncModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 p-6">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Connect Wearable</h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Select a provider to sync your health metrics.</p>
                    </div>
                    <button onClick={() => !syncingProvider && setShowSyncModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                
                <div className="space-y-3">
                    <ProviderButton 
                        icon={Heart} 
                        name="Apple Health" 
                        connected={data.deviceConnected === 'Apple Health'}
                        lastSync={data.deviceConnected === 'Apple Health' ? data.lastSync : undefined}
                        loading={syncingProvider === 'Apple Health'}
                        onClick={() => handleSyncClick('Apple Health')} 
                    />
                    <ProviderButton 
                        icon={Smartphone} 
                        name="Google Fit" 
                        connected={data.deviceConnected === 'Google Fit'}
                        lastSync={data.deviceConnected === 'Google Fit' ? data.lastSync : undefined}
                        loading={syncingProvider === 'Google Fit'}
                        onClick={() => handleSyncClick('Google Fit')} 
                    />
                    <ProviderButton 
                        icon={Watch} 
                        name="Oura Cloud" 
                        connected={data.deviceConnected === 'Oura Cloud'}
                        lastSync={data.deviceConnected === 'Oura Cloud' ? data.lastSync : undefined}
                        loading={syncingProvider === 'Oura Cloud'}
                        onClick={() => handleSyncClick('Oura Cloud')} 
                    />
                    <ProviderButton 
                        icon={Watch} 
                        name="Fitbit" 
                        connected={data.deviceConnected === 'Fitbit'}
                        lastSync={data.deviceConnected === 'Fitbit' ? data.lastSync : undefined}
                        loading={syncingProvider === 'Fitbit'}
                        onClick={() => handleSyncClick('Fitbit')} 
                    />
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

const ProviderButton = ({ icon: Icon, name, connected, loading, lastSync, onClick }: any) => (
    <button 
        onClick={onClick}
        disabled={loading || connected}
        className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
            connected 
            ? 'bg-teal-50 dark:bg-teal-900/20 border-teal-200 dark:border-teal-800 cursor-default' 
            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-teal-400 dark:hover:border-teal-500 hover:shadow-sm'
        } ${loading ? 'opacity-80 cursor-wait' : ''}`}
    >
        <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${connected ? 'bg-teal-100 dark:bg-teal-900' : 'bg-slate-100 dark:bg-slate-700'}`}>
                <Icon className={`w-5 h-5 ${connected ? 'text-teal-700 dark:text-teal-400' : 'text-slate-600 dark:text-slate-400'}`} />
            </div>
            <div className="text-left">
                <span className={`block font-semibold ${connected ? 'text-teal-900 dark:text-teal-100' : 'text-slate-700 dark:text-slate-200'}`}>
                    {name}
                </span>
                {connected && lastSync && (
                    <span className="text-xs text-teal-600 dark:text-teal-400/80">Last synced: {lastSync}</span>
                )}
            </div>
        </div>
        
        {loading ? (
            <RefreshCw className="w-5 h-5 text-teal-600 animate-spin" />
        ) : connected ? (
            <div className="flex items-center gap-2 px-3 py-1 bg-teal-100 dark:bg-teal-900/50 rounded-full">
                <Check className="w-3 h-3 text-teal-600 dark:text-teal-400" />
                <span className="text-xs font-bold text-teal-600 dark:text-teal-400">ACTIVE</span>
            </div>
        ) : (
            <span className="text-sm text-slate-400 font-medium">Connect</span>
        )}
    </button>
)

const MetricCard = ({ icon: Icon, label, value, trend, trendUp, color, bg }: any) => (
  <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-start justify-between hover:shadow-md transition-all duration-200">
    <div>
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{label}</p>
      <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{value}</h3>
      <p className={`text-xs font-medium mt-2 ${trendUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>
        {trend}
      </p>
    </div>
    <div className={`p-3 rounded-xl ${bg} ${color}`}>
      <Icon className="w-5 h-5" />
    </div>
  </div>
);

export default Dashboard;