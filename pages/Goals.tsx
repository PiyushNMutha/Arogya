import React, { useState } from 'react';
import { Target, Footprints, Moon, Activity, Sparkles, Trophy, ChevronRight } from 'lucide-react';
import { HealthData, UserGoals } from '../types';
import { getGoalCoachInsight } from '../services/gemini';
import ReactMarkdown from 'react-markdown';

interface Props {
  data: HealthData;
  goals: UserGoals;
  setGoals: (goals: UserGoals) => void;
}

const Goals: React.FC<Props> = ({ data, goals, setGoals }) => {
  const [editing, setEditing] = useState(false);
  const [tempGoals, setTempGoals] = useState<UserGoals>(goals);
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSave = () => {
    setGoals(tempGoals);
    setEditing(false);
    setInsight(null); // Clear old insight on update
  };

  const getEncouragement = async () => {
    setLoading(true);
    const text = await getGoalCoachInsight(goals, data);
    setInsight(text);
    setLoading(false);
  };

  const calculateProgress = (current: number, target: number) => {
    return Math.min(Math.round((current / target) * 100), 100);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Target className="w-8 h-8 text-teal-600 dark:text-teal-400" />
            Your Wellness Goals
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Set your daily targets and let Arogya guide you.</p>
        </div>
        
        <div className="flex gap-3">
             <button
                onClick={getEncouragement}
                disabled={loading}
                className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl transition-all shadow-sm disabled:opacity-70"
            >
                <Sparkles className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span>{loading ? 'Consulting Arogya...' : 'Get Encouragement'}</span>
            </button>
            <button
                onClick={() => {
                    if (editing) handleSave();
                    else setEditing(true);
                }}
                className={`px-5 py-2.5 rounded-xl font-medium transition-all ${
                    editing 
                    ? 'bg-teal-600 hover:bg-teal-700 text-white shadow-md' 
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                }`}
            >
                {editing ? 'Save Changes' : 'Edit Goals'}
            </button>
        </div>
      </div>

      {insight && (
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 p-6 rounded-2xl border border-indigo-100 dark:border-indigo-800 shadow-sm animate-fade-in flex gap-4">
            <div className="p-3 bg-white dark:bg-slate-800 rounded-full h-fit shadow-sm text-indigo-500 shrink-0">
                <Sparkles className="w-6 h-6" />
            </div>
            <div>
                <h3 className="font-semibold text-indigo-900 dark:text-indigo-200 mb-1">Coach Arogya says:</h3>
                <div className="prose prose-sm text-slate-700 dark:text-slate-300 dark:prose-invert">
                    <ReactMarkdown>{insight}</ReactMarkdown>
                </div>
            </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Steps Goal */}
        <GoalCard 
            icon={Footprints}
            title="Daily Steps"
            current={data.steps}
            target={editing ? tempGoals.steps : goals.steps}
            unit="steps"
            color="emerald"
            progress={calculateProgress(data.steps, goals.steps)}
            editing={editing}
            renderInput={() => (
                <div className="mt-4 space-y-2">
                    <div className="flex justify-between text-xs font-medium text-slate-500">
                        <span>1,000</span>
                        <span>20,000</span>
                    </div>
                    <input 
                        type="range" 
                        min="1000" 
                        max="20000" 
                        step="500"
                        value={tempGoals.steps}
                        onChange={(e) => setTempGoals({...tempGoals, steps: parseInt(e.target.value)})}
                        className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                    <div className="text-center font-bold text-emerald-600 dark:text-emerald-400">
                        {tempGoals.steps.toLocaleString()} steps
                    </div>
                </div>
            )}
        />

        {/* Sleep Goal */}
        <GoalCard 
            icon={Moon}
            title="Sleep Duration"
            current={data.lastSleepDuration}
            target={editing ? tempGoals.sleep : goals.sleep}
            unit="hours"
            color="indigo"
            progress={calculateProgress(data.lastSleepDuration, goals.sleep)}
            editing={editing}
            renderInput={() => (
                <div className="mt-4 space-y-2">
                    <div className="flex justify-between text-xs font-medium text-slate-500">
                        <span>4 hrs</span>
                        <span>12 hrs</span>
                    </div>
                    <input 
                        type="range" 
                        min="4" 
                        max="12" 
                        step="0.5"
                        value={tempGoals.sleep}
                        onChange={(e) => setTempGoals({...tempGoals, sleep: parseFloat(e.target.value)})}
                        className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                    />
                    <div className="text-center font-bold text-indigo-600 dark:text-indigo-400">
                        {tempGoals.sleep} hours
                    </div>
                </div>
            )}
        />

        {/* Active Minutes Goal */}
        <GoalCard 
            icon={Activity}
            title="Active Minutes"
            current={data.activeMinutes}
            target={editing ? tempGoals.activeMinutes : goals.activeMinutes}
            unit="mins"
            color="orange"
            progress={calculateProgress(data.activeMinutes, goals.activeMinutes)}
            editing={editing}
            renderInput={() => (
                <div className="mt-4 space-y-2">
                    <div className="flex justify-between text-xs font-medium text-slate-500">
                        <span>10 mins</span>
                        <span>180 mins</span>
                    </div>
                    <input 
                        type="range" 
                        min="10" 
                        max="180" 
                        step="5"
                        value={tempGoals.activeMinutes}
                        onChange={(e) => setTempGoals({...tempGoals, activeMinutes: parseInt(e.target.value)})}
                        className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
                    />
                    <div className="text-center font-bold text-orange-600 dark:text-orange-400">
                        {tempGoals.activeMinutes} mins
                    </div>
                </div>
            )}
        />
      </div>

      {/* Summary Section */}
      {!editing && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                  <div className="p-4 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-500 rounded-full">
                      <Trophy className="w-8 h-8" />
                  </div>
                  <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">Daily Consistency</h3>
                      <p className="text-slate-500 dark:text-slate-400">You've hit your steps goal 4 days this week!</p>
                  </div>
              </div>
              <div className="flex gap-2">
                   {[1, 1, 1, 1, 0, 0, 0].map((hit, i) => (
                       <div key={i} className={`w-8 h-12 rounded-lg flex items-center justify-center ${hit ? 'bg-teal-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-300'}`}>
                           {hit ? <Trophy className="w-4 h-4" /> : <div className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-700" />}
                       </div>
                   ))}
              </div>
          </div>
      )}
    </div>
  );
};

const GoalCard = ({ icon: Icon, title, current, target, unit, color, progress, editing, renderInput }: any) => {
    const colorClasses: Record<string, string> = {
        emerald: 'text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400',
        indigo: 'text-indigo-600 bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-400',
        orange: 'text-orange-600 bg-orange-100 dark:bg-orange-900/30 dark:text-orange-400',
    };

    const barColors: Record<string, string> = {
        emerald: 'bg-emerald-500',
        indigo: 'bg-indigo-500',
        orange: 'bg-orange-500',
    };

    return (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${colorClasses[color]}`}>
                    <Icon className="w-6 h-6" />
                </div>
                {!editing && (
                    <div className="text-right">
                         <span className="text-xs text-slate-400 uppercase font-semibold">Goal</span>
                         <p className="font-bold text-slate-900 dark:text-white">{target} <span className="text-sm font-normal text-slate-500">{unit}</span></p>
                    </div>
                )}
            </div>
            
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">{title}</h3>

            {editing ? (
                renderInput()
            ) : (
                <>
                    <div className="flex items-end gap-1 mb-2">
                        <span className="text-3xl font-bold text-slate-900 dark:text-white">{current}</span>
                        <span className="text-sm text-slate-500 font-medium mb-1.5">/ {target} {unit}</span>
                    </div>

                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden">
                        <div 
                            className={`h-full rounded-full transition-all duration-1000 ${barColors[color]}`} 
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                    <p className="text-xs text-slate-400 mt-2 text-right">{progress}% Complete</p>
                </>
            )}
        </div>
    );
}

export default Goals;