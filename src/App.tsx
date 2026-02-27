/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Activity, 
  Utensils, 
  User as UserIcon, 
  Camera, 
  Zap, 
  ChevronRight, 
  Check,
  Dumbbell, 
  Flame, 
  Target,
  MessageSquare,
  BarChart3,
  Settings,
  Plus,
  History,
  Clock,
  MoreHorizontal,
  Package,
  Lock,
  Users,
  Flag,
  TrendingUp,
  Share2,
  Heart
} from 'lucide-react';
import { User, Workout, Meal, XP_TABLE, LEVEL_TITLES, REWARDS_ROADMAP, Challenge, LeaderboardEntry, THEMES, Goal, SocialPost } from './types';
import { geminiService } from './services/geminiService';
import { PRESET_PLANS } from './presets';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const notify = (title: string, body: string) => {
  if (!("Notification" in window)) return;
  if (Notification.permission === "granted") {
    new Notification(title, { body, icon: 'https://picsum.photos/100/100' });
  }
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'training' | 'nutrition' | 'coach' | 'community' | 'goals' | 'roadmap' | 'inventory' | 'leaderboard' | 'history' | 'settings'>('dashboard');
  const [goals, setGoals] = useState<Goal[]>([
    { id: '1', title: 'Bench Press PR', targetValue: 100, currentValue: 85, unit: 'kg', deadline: '2026-04-01', category: 'strength' },
    { id: '2', title: 'Body Weight', targetValue: 72, currentValue: 75, unit: 'kg', deadline: '2026-05-15', category: 'weight' },
    { id: '3', title: 'Weekly Workouts', targetValue: 5, currentValue: 3, unit: 'sessions', deadline: '2026-03-01', category: 'consistency' }
  ]);
  const [socialPosts, setSocialPosts] = useState<SocialPost[]>([
    { id: '1', userName: 'IronMike', userLevel: 42, content: 'Just hit a new PR on Squats! 180kg feeling light. 🚀', timestamp: '2h ago', likes: 12, type: 'achievement' },
    { id: '2', userName: 'SarahFit', userLevel: 28, content: 'Morning run completed. 10km in the books. 🏃‍♀️', timestamp: '4h ago', likes: 8, type: 'workout' },
    { id: '3', userName: 'ApexBot', userLevel: 999, content: 'Welcome to the new Community Feed! Connect with other athletes.', timestamp: '1d ago', likes: 100, type: 'status' }
  ]);
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(0);
  const [stats, setStats] = useState<{ workouts: Workout[], meals: Meal[] }>({ workouts: [], meals: [] });
  const [coachChat, setCoachChat] = useState<{ role: 'user' | 'ai', text: string }[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Form State for Onboarding
  const [formData, setFormData] = useState({
    name: '',
    age: 25,
    gender: 'Male',
    height: 180,
    weight: 75,
    primary_sport: 'Basketball',
    skill_tier: 'Intermediate',
    goal: 'Athletic Performance',
    equipment_access: 'Gym',
    equipment_list: ''
  });

  const [trainingPlan, setTrainingPlan] = useState<any[]>([]);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [showLogSuccess, setShowLogSuccess] = useState(false);
  const [customPlans, setCustomPlans] = useState<any[]>([]);
  const [showPlanBuilder, setShowPlanBuilder] = useState(false);
  const [showNewGoalModal, setShowNewGoalModal] = useState(false);
  const [showLogMealModal, setShowLogMealModal] = useState(false);
  const [newMealData, setNewMealData] = useState({ name: '', calories: 0, protein: 0, carbs: 0, fats: 0 });
  const [newGoal, setNewGoal] = useState({ title: '', targetValue: 0, unit: '', category: 'strength' as any, deadline: '' });
  const [newPlan, setNewPlan] = useState({ name: '', exercises: [] as any[] });
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  useEffect(() => {
    if ("Notification" in window) {
      setNotificationsEnabled(Notification.permission === "granted");
    }
  }, []);

  const requestNotificationPermission = async () => {
    if (!("Notification" in window)) return;
    const permission = await Notification.requestPermission();
    setNotificationsEnabled(permission === "granted");
    if (permission === "granted") {
      notify("APEX ACTIVATED", "Notifications are now online. Stay elite.");
    }
  };

  useEffect(() => {
    // Check if user exists in local storage or DB
    const savedUserId = localStorage.getItem('apex_user_id');
    if (savedUserId) {
      fetchUser(parseInt(savedUserId));
    } else {
      setShowOnboarding(true);
      setLoading(false);
    }
  }, []);

  const fetchUser = async (id: number) => {
    try {
      const res = await fetch(`/api/user/${id}`);
      if (!res.ok) {
        if (res.status === 404) {
          setShowOnboarding(true);
          return;
        }
        throw new Error(`Server error: ${res.status}`);
      }
      const data = await res.json();
      if (data) {
        setUser(data);
        fetchStats(id);
        fetchCustomPlans(id);
      } else {
        setShowOnboarding(true);
      }
    } catch (e) {
      console.error("Error fetching user:", e);
      // If we can't fetch the user, show onboarding as fallback
      setShowOnboarding(true);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomPlans = async (id: number) => {
    try {
      const res = await fetch(`/api/custom_plans/${id}`);
      if (!res.ok) throw new Error("Failed to fetch plans");
      const data = await res.json();
      setCustomPlans(data);
    } catch (e) {
      console.error("Error fetching custom plans:", e);
      setCustomPlans([]);
    }
  };

  const fetchStats = async (id: number) => {
    try {
      const res = await fetch(`/api/stats/${id}`);
      if (!res.ok) throw new Error("Failed to fetch stats");
      const data = await res.json();
      setStats(data);

      const [cRes, lRes] = await Promise.all([
        fetch(`/api/challenges/${id}`),
        fetch('/api/leaderboard')
      ]);
      
      if (cRes.ok) {
        const cData = await cRes.json();
        setChallenges(cData);
      }
      
      if (lRes.ok) {
        const lData = await lRes.json();
        setLeaderboard(lData);
      }
    } catch (e) {
      console.error("Error fetching stats:", e);
    }
  };

  const generatePlan = async () => {
    if (!user) return;
    setIsGeneratingPlan(true);
    try {
      const plan = await geminiService.generateTrainingPlan(user);
      setTrainingPlan(plan);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  const handleOnboardingSubmit = async () => {
    const res = await fetch('/api/user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    const data = await res.json();
    localStorage.setItem('apex_user_id', data.id.toString());
    fetchUser(data.id);
    setShowOnboarding(false);
  };

  const saveCustomPlan = async () => {
    if (!user || !newPlan.name || newPlan.exercises.length === 0) return;
    const res = await fetch('/api/custom_plans', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: user.id, name: newPlan.name, exercises: newPlan.exercises })
    });
    if (res.ok) {
      fetchCustomPlans(user.id);
      setShowPlanBuilder(false);
      setNewPlan({ name: '', exercises: [] });
    }
  };

  const handleLogWorkout = async (type: string, duration: number, intensity: number) => {
    if (!user) return;
    const xp_earned = XP_TABLE.WORKOUT + (intensity * 10);
    const res = await fetch('/api/workout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: user.id, type, duration, intensity, xp_earned })
    });
    const data = await res.json();
    const leveledUp = data.newLevel > user.level;
    setUser({ ...user, xp: data.newXp, level: data.newLevel });
    fetchStats(user.id);
    
    setShowLogSuccess(true);
    setTimeout(() => setShowLogSuccess(false), 3000);

    if (leveledUp) {
      notify("LEVEL UP!", `You've reached Level ${data.newLevel}! Your digital twin is evolving.`);
    } else {
      notify("WORKOUT LOGGED", `+${xp_earned} XP earned. Keep pushing.`);
    }
  };

  const startScanner = async () => {
    setIsScanning(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (e) {
      console.error(e);
      setIsScanning(false);
    }
  };

  const captureAndAnalyze = async () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        context.drawImage(videoRef.current, 0, 0, 640, 480);
        const base64Image = canvasRef.current.toDataURL('image/jpeg').split(',')[1];
        
        // Stop stream
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        setIsScanning(false);

        // Analyze with Gemini
        const result = await geminiService.analyzeFood(base64Image);
        console.log("Analysis Result:", result);
        // Here you would normally save to DB
      }
    }
  };

  const handleCoachQuery = async (query: string) => {
    setCoachChat(prev => [...prev, { role: 'user', text: query }]);
    const advice = await geminiService.getCoachAdvice(query, { user, stats });
    setCoachChat(prev => [...prev, { role: 'ai', text: advice || "I'm not sure, let me check." }]);
  };

  const handleLogMeal = async (meal: any) => {
    if (!user) return;
    const res = await fetch('/api/meal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: user.id, ...meal, health_score: 85 })
    });
    if (res.ok) {
      fetchStats(user.id);
      setShowLogMealModal(false);
      setNewMealData({ name: '', calories: 0, protein: 0, carbs: 0, fats: 0 });
      notify("MEAL LOGGED", "Fuel system updated. Stay consistent.");
    }
  };

  const updateTheme = async (themeId: string) => {
    if (!user) return;
    const res = await fetch('/api/user/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...user, theme: themeId })
    });
    if (res.ok) {
      setUser({ ...user, theme: themeId });
    }
  };

  const PerformanceAnalytics = () => {
    const data = [
      { name: 'Mon', xp: 400, intensity: 24 },
      { name: 'Tue', xp: 300, intensity: 13 },
      { name: 'Wed', xp: 200, intensity: 98 },
      { name: 'Thu', xp: 278, intensity: 39 },
      { name: 'Fri', xp: 189, intensity: 48 },
      { name: 'Sat', xp: 239, intensity: 38 },
      { name: 'Sun', xp: 349, intensity: 43 },
    ];

    return (
      <div className="h-64 w-full mt-6">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorXp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={isLight ? "#e2e8f0" : "#27272a"} vertical={false} />
            <XAxis 
              dataKey="name" 
              stroke={isLight ? "#64748b" : "#71717a"} 
              fontSize={10} 
              tickLine={false} 
              axisLine={false}
            />
            <YAxis hide />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: isLight ? '#fff' : '#18181b', 
                border: 'none', 
                borderRadius: '12px',
                fontSize: '12px',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
              }} 
            />
            <Area 
              type="monotone" 
              dataKey="xp" 
              stroke="#10B981" 
              fillOpacity={1} 
              fill="url(#colorXp)" 
              strokeWidth={3}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    );
  };

  const currentTheme = THEMES.find(t => t.id === (user?.theme || 'midnight')) || THEMES[0];
  const isLight = currentTheme.id === 'light';
  const cardClass = isLight ? 'bg-white/70 border-zinc-200 shadow-sm' : 'bg-zinc-900/50 border-white/5';
  const currentTitle = LEVEL_TITLES.find(t => (user?.level || 1) >= t.min && (user?.level || 1) <= t.max) || LEVEL_TITLES[0];

  const userBadges = user?.badges ? JSON.parse(user.badges) : [];

  const getDynamicMuscleData = () => {
    const isHome = user?.equipment_access === 'Home';
    const hasDumbbells = user?.equipment_list?.toLowerCase().includes('dumbbell');
    const hasPullupBar = user?.equipment_list?.toLowerCase().includes('pull-up');
    
    if (isHome) {
      return [
        { group: 'Chest', load: hasDumbbells ? 65 : 40 },
        { group: 'Back', load: hasPullupBar ? 75 : 30 },
        { group: 'Legs', load: hasDumbbells ? 70 : 50 },
        { group: 'Arms', load: hasDumbbells ? 80 : 45 },
        { group: 'Core', load: 85 },
      ];
    }
    return [
      { group: 'Chest', load: 85 },
      { group: 'Back', load: 80 },
      { group: 'Legs', load: 95 },
      { group: 'Arms', load: 70 },
      { group: 'Core', load: 75 },
    ];
  };

  const getDynamicProjections = () => {
    const isHome = user?.equipment_access === 'Home';
    const hasDumbbells = user?.equipment_list?.toLowerCase().includes('dumbbell');
    
    if (isHome) {
      return [
        { exercise: hasDumbbells ? 'DB Press' : 'Push-ups', current: hasDumbbells ? 30 : 50, goal: hasDumbbells ? 45 : 100, days: 30 },
        { exercise: hasDumbbells ? 'Goblet Squat' : 'Air Squat', current: hasDumbbells ? 40 : 100, goal: hasDumbbells ? 60 : 250, days: 45 },
      ];
    }
    return [
      { exercise: 'Bench Press', current: 85, goal: 100, days: 42 },
      { exercise: 'Squat', current: 120, goal: 140, days: 56 },
    ];
  };

  const muscleData = getDynamicMuscleData();
  const projections = getDynamicProjections();

  if (loading) return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full"
      />
    </div>
  );

  if (showOnboarding) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-white p-6 flex flex-col justify-center">
        <div className="max-w-md mx-auto w-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="text-center">
              <h1 className="text-4xl font-bold tracking-tighter text-emerald-500 italic">APEX ATHLETE</h1>
              <p className="text-zinc-500 mt-2">Initialize your digital twin.</p>
            </div>

            {onboardingStep === 0 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest ml-1">Identity</p>
                  <input 
                    type="text" 
                    placeholder="Full Name" 
                    className="w-full bg-zinc-900 border border-zinc-800 p-4 rounded-xl focus:outline-none focus:border-emerald-500"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest ml-1">Age</p>
                    <input 
                      type="number" 
                      placeholder="Age" 
                      className="w-full bg-zinc-900 border border-zinc-800 p-4 rounded-xl focus:outline-none focus:border-emerald-500"
                      value={formData.age || ''}
                      onChange={e => setFormData({...formData, age: parseInt(e.target.value) || 0})}
                    />
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest ml-1">Gender</p>
                    <select 
                      className="w-full bg-zinc-900 border border-zinc-800 p-4 rounded-xl focus:outline-none focus:border-emerald-500"
                      value={formData.gender}
                      onChange={e => setFormData({...formData, gender: e.target.value})}
                    >
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest ml-1">Height (cm)</p>
                    <input 
                      type="number" 
                      placeholder="Height (cm)" 
                      className="w-full bg-zinc-900 border border-zinc-800 p-4 rounded-xl focus:outline-none focus:border-emerald-500"
                      value={formData.height || ''}
                      onChange={e => setFormData({...formData, height: parseInt(e.target.value) || 0})}
                    />
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest ml-1">Weight (kg)</p>
                    <input 
                      type="number" 
                      placeholder="Weight (kg)" 
                      className="w-full bg-zinc-900 border border-zinc-800 p-4 rounded-xl focus:outline-none focus:border-emerald-500"
                      value={formData.weight || ''}
                      onChange={e => setFormData({...formData, weight: parseInt(e.target.value) || 0})}
                    />
                  </div>
                </div>
                <button 
                  onClick={() => setOnboardingStep(1)}
                  className="w-full bg-emerald-500 text-black font-bold p-4 rounded-xl hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2"
                >
                  Next <ChevronRight size={20} />
                </button>
              </div>
            )}

            {onboardingStep === 1 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-bold text-emerald-500 uppercase tracking-widest ml-1">Primary Goal</p>
                  <select 
                    className="w-full bg-zinc-900 border border-zinc-800 p-4 rounded-xl focus:outline-none focus:border-emerald-500"
                    value={formData.goal}
                    onChange={e => setFormData({...formData, goal: e.target.value})}
                  >
                    <option>Weight Loss</option>
                    <option>Muscle Gain</option>
                    <option>Endurance</option>
                    <option>Strength</option>
                    <option>Athletic Performance</option>
                    <option>General Fitness</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold text-emerald-500 uppercase tracking-widest ml-1">Primary Sport</p>
                  <select 
                    className="w-full bg-zinc-900 border border-zinc-800 p-4 rounded-xl focus:outline-none focus:border-emerald-500"
                    value={formData.primary_sport}
                    onChange={e => setFormData({...formData, primary_sport: e.target.value})}
                  >
                    <option>Basketball</option>
                    <option>Football</option>
                    <option>Soccer</option>
                    <option>Tennis</option>
                    <option>Volleyball</option>
                    <option>MMA</option>
                    <option>Boxing</option>
                    <option>Swimming</option>
                    <option>Running</option>
                    <option>Cycling</option>
                    <option>Crossfit</option>
                    <option>Yoga</option>
                    <option>Powerlifting</option>
                    <option>Bodybuilding</option>
                    <option>Rugby</option>
                    <option>Cricket</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold text-emerald-500 uppercase tracking-widest ml-1">Skill Tier</p>
                  <select 
                    className="w-full bg-zinc-900 border border-zinc-800 p-4 rounded-xl focus:outline-none focus:border-emerald-500"
                    value={formData.skill_tier}
                    onChange={e => setFormData({...formData, skill_tier: e.target.value})}
                  >
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                    <option>Semi-Pro</option>
                    <option>Pro</option>
                  </select>
                </div>
                <button 
                  onClick={() => setOnboardingStep(2)}
                  className="w-full bg-emerald-500 text-black font-bold p-4 rounded-xl hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2"
                >
                  Next <ChevronRight size={20} />
                </button>
              </div>
            )}

            {onboardingStep === 2 && (
              <div className="space-y-4">
                <p className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Environment & Gear</p>
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => setFormData({...formData, equipment_access: 'Home'})}
                    className={`p-4 rounded-xl border font-bold transition-all ${formData.equipment_access === 'Home' ? 'bg-emerald-500 text-black border-emerald-500' : 'bg-zinc-900 border-zinc-800 text-zinc-400'}`}
                  >
                    Home
                  </button>
                  <button 
                    onClick={() => setFormData({...formData, equipment_access: 'Gym'})}
                    className={`p-4 rounded-xl border font-bold transition-all ${formData.equipment_access === 'Gym' ? 'bg-emerald-500 text-black border-emerald-500' : 'bg-zinc-900 border-zinc-800 text-zinc-400'}`}
                  >
                    Gym
                  </button>
                </div>
                
                <div className="space-y-2">
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Select Your Equipment</p>
                  <div className="grid grid-cols-2 gap-2">
                    {['Dumbbells', 'Pull-up Bar', 'Bench', 'Resistance Bands', 'Kettlebell', 'Barbell'].map(item => {
                      const isSelected = formData.equipment_list.includes(item);
                      return (
                        <button
                          key={item}
                          onClick={() => {
                            const list = formData.equipment_list.split(', ').filter(i => i);
                            if (isSelected) {
                              setFormData({...formData, equipment_list: list.filter(i => i !== item).join(', ')});
                            } else {
                              setFormData({...formData, equipment_list: [...list, item].join(', ')});
                            }
                          }}
                          className={`p-3 rounded-xl border text-xs font-bold transition-all ${isSelected ? 'bg-emerald-500/20 border-emerald-500 text-emerald-500' : 'bg-zinc-900 border-zinc-800 text-zinc-500'}`}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <textarea 
                  placeholder="Other equipment..." 
                  className="w-full bg-zinc-900 border border-zinc-800 p-4 rounded-xl focus:outline-none focus:border-emerald-500 h-20 resize-none text-sm"
                  value={formData.equipment_list}
                  onChange={e => setFormData({...formData, equipment_list: e.target.value})}
                />
                <button 
                  onClick={handleOnboardingSubmit}
                  className="w-full bg-emerald-500 text-black font-bold p-4 rounded-xl hover:bg-emerald-400 transition-colors"
                >
                  Create Digital Twin
                </button>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isLight ? 'text-zinc-900' : 'text-white'} font-sans selection:bg-emerald-500 selection:text-black transition-colors duration-1000`} style={{ backgroundColor: currentTheme.colors.bg }}>
      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        {currentTheme.animated ? (
          <div className="absolute inset-0">
            <motion.div 
              animate={{ 
                scale: [1, 1.3, 1],
                rotate: [0, 90, 180, 270, 360],
                opacity: [0.1, 0.4, 0.1]
              }}
              transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
              className="absolute top-[-30%] left-[-30%] w-[160%] h-[160%] blur-[180px]"
              style={{ 
                background: `radial-gradient(circle at center, ${currentTheme.colors.accent}, ${currentTheme.colors.secondary}, transparent)` 
              }}
            />
            {/* 4K Moving Particles - Enhanced */}
            <div className="absolute inset-0">
              {[...Array(40)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ 
                    x: Math.random() * 100 + "%", 
                    y: Math.random() * 100 + "%",
                    opacity: 0 
                  }}
                  animate={{ 
                    y: [null, "-20%"],
                    x: [null, (Math.random() - 0.5) * 20 + "%"],
                    opacity: [0, 0.7, 0],
                    scale: [0, Math.random() * 2 + 1, 0]
                  }}
                  transition={{ 
                    duration: Math.random() * 15 + 15, 
                    repeat: Infinity,
                    delay: Math.random() * 15
                  }}
                  className="absolute w-1 h-1 rounded-full blur-[1px]"
                  style={{ backgroundColor: currentTheme.colors.accent }}
                />
              ))}
            </div>
            {/* Cosmic Dust Effect */}
            <motion.div 
              animate={{ opacity: [0.05, 0.15, 0.05] }}
              transition={{ duration: 10, repeat: Infinity }}
              className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10 mix-blend-screen"
            />
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 mix-blend-overlay" />
          </div>
        ) : (
          <>
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full opacity-20 blur-[120px]" style={{ backgroundColor: currentTheme.colors.accent }} />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full opacity-10 blur-[120px]" style={{ backgroundColor: currentTheme.colors.secondary }} />
          </>
        )}
      </div>
      <header className="p-6 flex justify-between items-center border-b border-white/5 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center rotate-3 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
            <Zap className="text-black" size={24} fill="black" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tighter italic leading-none">APEX</h1>
            <p className="text-[10px] text-emerald-500 font-bold tracking-widest uppercase">Athlete Ecosystem</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={requestNotificationPermission}
            className={`p-2 rounded-xl border transition-all ${notificationsEnabled ? 'border-emerald-500/50 text-emerald-500' : 'border-white/10 text-zinc-500 hover:text-white'}`}
            title={notificationsEnabled ? "Notifications Active" : "Enable Notifications"}
          >
            <Zap size={20} fill={notificationsEnabled ? "currentColor" : "none"} />
          </button>
          <div className="text-right hidden sm:block">
            <p className="text-xs text-zinc-500 font-bold uppercase tracking-wider">Level {user?.level || 1}</p>
            <p className="text-sm font-bold text-emerald-500">{LEVEL_TITLES.find(t => (user?.level || 1) >= t.min && (user?.level || 1) <= t.max)?.title}</p>
          </div>
          <div 
            className="w-10 h-10 rounded-full bg-zinc-900 border border-white/10 flex items-center justify-center overflow-hidden cursor-pointer hover:border-emerald-500 transition-colors" 
            onClick={() => setActiveTab('settings')}
          >
            <UserIcon size={20} className="text-zinc-400" />
          </div>
        </div>
      </header>

      <main className="pb-24 max-w-7xl mx-auto px-6 pt-8">
          <AnimatePresence>
          {showLogSuccess && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.5, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.5, y: -50 }}
              className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] bg-emerald-500 text-black px-8 py-4 rounded-full font-black italic uppercase flex items-center gap-3 shadow-[0_0_30px_rgba(16,185,129,0.5)]"
            >
              <div className="w-8 h-8 rounded-full bg-black flex items-center justify-center">
                <Check size={20} className="text-emerald-500" />
              </div>
              <span>Workout Logged Successfully!</span>
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 2.5 }}
                className="absolute bottom-0 left-0 h-1 bg-black/20 rounded-full"
              />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, x: -20, filter: 'blur(10px)' }}
                animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, x: 20, filter: 'blur(10px)' }}
                transition={{ duration: 0.4, ease: "circOut" }}
                className="space-y-12"
              >
                {/* Profile Header */}
                <div className="flex items-center gap-6 mb-8">
                  <div className="relative">
                    {/* Godly PFP Frame */}
                    {(user?.level || 0) >= 100 ? (
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                        className="absolute -inset-3 rounded-full border-2 border-dashed border-yellow-500/50 opacity-50"
                      />
                    ) : null}
                    <div className="w-24 h-24 rounded-full bg-zinc-900 border-2 border-white/10 overflow-hidden relative group shadow-[0_0_30px_rgba(0,0,0,0.5)]">
                      {(user?.level || 0) >= 50 ? (
                        <motion.div 
                          animate={{ 
                            scale: [1, 1.1, 1],
                            opacity: [0.5, 0.8, 0.5]
                          }}
                          transition={{ duration: 3, repeat: Infinity }}
                          className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 to-blue-500/20"
                        />
                      ) : null}
                      <div className="w-full h-full flex items-center justify-center text-4xl">
                        {user?.gender === 'Female' ? '👩‍🚀' : '👨‍🚀'}
                      </div>
                      {/* Godly PFP Overlay - Moving 4K Effect */}
                      {(user?.level || 0) >= 100 && (
                        <motion.div 
                          animate={{ 
                            background: [
                              'radial-gradient(circle at 0% 0%, rgba(245,158,11,0.3) 0%, transparent 60%)',
                              'radial-gradient(circle at 100% 100%, rgba(245,158,11,0.3) 0%, transparent 60%)',
                              'radial-gradient(circle at 0% 100%, rgba(245,158,11,0.3) 0%, transparent 60%)',
                              'radial-gradient(circle at 100% 0%, rgba(245,158,11,0.3) 0%, transparent 60%)',
                              'radial-gradient(circle at 0% 0%, rgba(245,158,11,0.3) 0%, transparent 60%)'
                            ]
                          }}
                          transition={{ duration: 8, repeat: Infinity }}
                          className="absolute inset-0 pointer-events-none mix-blend-screen"
                        />
                      )}
                      {/* Particle Effects for Godly PFP */}
                      {(user?.level || 0) >= 100 && (
                        <div className="absolute inset-0 overflow-hidden">
                          {[...Array(6)].map((_, i) => (
                            <motion.div
                              key={i}
                              animate={{ 
                                y: [-10, 110],
                                x: [Math.random() * 100, Math.random() * 100],
                                opacity: [0, 1, 0]
                              }}
                              transition={{ 
                                duration: 2 + Math.random() * 2, 
                                repeat: Infinity,
                                delay: Math.random() * 2
                              }}
                              className="absolute w-0.5 h-0.5 bg-yellow-400 rounded-full"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                    {(user?.level || 0) >= 100 && (
                      <motion.div 
                        animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute -top-1 -right-1 w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-600 rounded-full flex items-center justify-center text-xs shadow-[0_0_20px_rgba(245,158,11,0.6)] border border-white/20"
                      >
                        👑
                      </motion.div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h2 className="text-5xl font-black italic tracking-tighter uppercase leading-none">{user?.name}</h2>
                      <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${currentTitle.color} border-current/20 bg-current/5 backdrop-blur-sm`}>
                        {currentTitle.title}
                      </span>
                    </div>
                    <p className="text-zinc-500 font-bold flex items-center gap-2 uppercase tracking-widest text-xs">
                      <Activity size={14} className="text-emerald-500" />
                      Level {user?.level} Elite Athlete • {user?.primary_sport}
                    </p>
                  </div>
                </div>
              {/* Level Progress */}
              <section className={cn(cardClass, "rounded-3xl p-8 relative overflow-hidden group")}>
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Trophy size={120} />
                </div>
                <div className="relative z-10">
                  <div className="flex justify-between items-end mb-4">
                    <div>
                      <h2 className="text-3xl font-black italic tracking-tighter mb-1 uppercase">Athlete Status</h2>
                      <p className="text-zinc-500 text-sm font-medium uppercase tracking-widest">Next Unlock: {REWARDS_ROADMAP.find(r => r.level > (user?.level || 0))?.name || 'MAX'}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-4xl font-black text-emerald-500 italic">Lvl {user?.level}</span>
                    </div>
                  </div>
                  <div className="h-4 bg-black/40 rounded-full overflow-hidden border border-white/5">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, ((user?.xp || 0) % (user?.level ? user.level * 100 : 1000)) / (user?.level ? user.level : 10))}%` }}
                      className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.5)]"
                    />
                  </div>
                  <div className="flex justify-between mt-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                    <span>{user?.xp} XP</span>
                    <span>{currentTitle.title} Rank</span>
                  </div>
                </div>
              </section>

              {/* Performance Analytics */}
              <section className={cn(cardClass, "rounded-3xl p-8")}>
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-xl font-black italic flex items-center gap-2 uppercase">
                    <TrendingUp className="text-emerald-500" size={20} /> Performance Trend
                  </h3>
                  <div className="flex gap-2">
                    <span className="w-3 h-3 rounded-full bg-emerald-500" />
                    <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">XP Velocity</span>
                  </div>
                </div>
                <PerformanceAnalytics />
              </section>

              {/* Muscle Heat Map & Projections */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <section className={`${cardClass} rounded-3xl p-8`}>
                  <h3 className="text-xl font-black italic mb-6 flex items-center gap-2">
                    <Activity className="text-emerald-500" size={20} /> MUSCLE LOAD MAP
                  </h3>
                  <div className="space-y-4">
                    {muscleData.map((m, i) => (
                      <div key={i} className="space-y-2">
                        <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
                          <span className="text-zinc-400">{m.group}</span>
                          <span className="text-emerald-500">{m.load}%</span>
                        </div>
                        <div className="h-1.5 bg-black rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${m.load}%` }}
                            className="h-full bg-emerald-500/50"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className={`${cardClass} rounded-3xl p-8`}>
                  <h3 className="text-xl font-black italic mb-6 flex items-center gap-2">
                    <Target className="text-emerald-500" size={20} /> PERFORMANCE FORECAST
                  </h3>
                  <div className="space-y-6">
                    {projections.map((p, i) => (
                      <div key={i} className="bg-black/40 border border-white/5 p-4 rounded-2xl">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <p className="font-bold text-lg">{p.exercise}</p>
                            <p className="text-xs text-zinc-500 uppercase font-bold tracking-widest">Target: {p.goal}kg</p>
                          </div>
                          <div className="text-right">
                            <p className="text-emerald-500 font-black italic text-xl">{p.days}d</p>
                            <p className="text-[10px] text-zinc-600 font-bold uppercase">Estimated</p>
                          </div>
                        </div>
                        <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500" style={{ width: `${(p.current/p.goal)*100}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* Badges Section */}
              <section>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-black italic tracking-tighter">REWARDS & BADGES</h3>
                  <p className="text-xs font-bold text-emerald-500 uppercase tracking-widest">{userBadges.length} UNLOCKED</p>
                </div>
                <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
                  {userBadges.map((badge: any, i: number) => (
                    <motion.div 
                      key={i}
                      whileHover={{ scale: 1.05 }}
                      className="flex-shrink-0 w-32 bg-zinc-900/50 border border-emerald-500/20 rounded-2xl p-4 text-center"
                    >
                      <div className="text-3xl mb-2">{badge.icon}</div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-500 mb-1">{badge.name}</p>
                      <p className="text-[8px] text-zinc-500 leading-tight">{badge.description}</p>
                    </motion.div>
                  ))}
                  {userBadges.length === 0 && (
                    <div className="w-full py-8 text-center border border-dashed border-white/5 rounded-2xl">
                      <p className="text-zinc-500 text-xs font-medium">Train to unlock your first badge</p>
                    </div>
                  )}
                </div>
              </section>

              {/* Grid Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-6 flex flex-col justify-between h-40">
                  <div className="flex justify-between items-start">
                    <div className="p-2 bg-orange-500/10 rounded-xl">
                      <Flame className="text-orange-500" size={20} />
                    </div>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Streak</span>
                  </div>
                  <div>
                    <p className="text-4xl font-black italic">{user?.streak || 0} DAYS</p>
                    <p className="text-xs text-zinc-500">Keep the momentum</p>
                  </div>
                </div>
                <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-6 flex flex-col justify-between h-40">
                  <div className="flex justify-between items-start">
                    <div className="p-2 bg-blue-500/10 rounded-xl">
                      <Activity className="text-blue-500" size={20} />
                    </div>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Workouts</span>
                  </div>
                  <div>
                    <p className="text-4xl font-black italic">{stats.workouts.length}</p>
                    <p className="text-xs text-zinc-500">Last 7 days</p>
                  </div>
                </div>
                <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-6 flex flex-col justify-between h-40">
                  <div className="flex justify-between items-start">
                    <div className="p-2 bg-emerald-500/10 rounded-xl">
                      <Target className="text-emerald-500" size={20} />
                    </div>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">TDEE</span>
                  </div>
                  <div>
                    <p className="text-4xl font-black italic">2,840</p>
                    <p className="text-xs text-zinc-500">Target kcal/day</p>
                  </div>
                </div>
              </div>

              {/* Daily Quests */}
              <section className="bg-emerald-500/5 border border-emerald-500/10 rounded-[40px] p-8">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-2xl font-black italic uppercase">Daily Quests</h3>
                    <p className="text-zinc-500 text-xs uppercase tracking-widest">Complete for bonus XP</p>
                  </div>
                  <div className="px-4 py-2 bg-emerald-500 text-black text-[10px] font-black rounded-full uppercase tracking-widest">
                    +500 XP Available
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { task: 'Complete 45min Workout', xp: 200, done: stats.workouts.length > 0 },
                    { task: 'Log 3 High-Protein Meals', xp: 150, done: stats.meals.length >= 3 },
                    { task: 'Hydrate: 3L Water', xp: 100, done: false },
                    { task: 'Check Community Feed', xp: 50, done: true }
                  ].map((quest, i) => (
                    <div key={i} className={cn("p-4 rounded-2xl border flex items-center justify-between transition-all", quest.done ? "bg-emerald-500/10 border-emerald-500/20" : "bg-black/20 border-white/5 opacity-60")}>
                      <div className="flex items-center gap-3">
                        <div className={cn("w-6 h-6 rounded-full flex items-center justify-center", quest.done ? "bg-emerald-500 text-black" : "border border-white/20")}>
                          {quest.done && <Check size={14} />}
                        </div>
                        <span className={cn("text-sm font-bold", quest.done ? "text-white" : "text-zinc-400")}>{quest.task}</span>
                      </div>
                      <span className="text-[10px] font-black italic text-emerald-500">+{quest.xp} XP</span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Recent Activity */}
              <section>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-black italic tracking-tighter">RECENT SESSIONS</h3>
                  <button 
                    onClick={() => setActiveTab('history')}
                    className="text-xs font-bold text-emerald-500 uppercase tracking-widest hover:underline"
                  >
                    View All
                  </button>
                </div>
                <div className="space-y-3">
                  {stats.workouts.map((w, i) => (
                    <div key={i} className="bg-zinc-900/30 border border-white/5 p-4 rounded-2xl flex items-center justify-between hover:bg-zinc-900/50 transition-colors cursor-pointer">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center">
                          <Dumbbell size={24} className="text-emerald-500" />
                        </div>
                        <div>
                          <p className="font-bold">{w.type}</p>
                          <p className="text-xs text-zinc-500">{new Date(w.date).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-black text-emerald-500">+{w.xp_earned} XP</p>
                        <p className="text-[10px] text-zinc-500 uppercase font-bold">{w.duration} MIN</p>
                      </div>
                    </div>
                  ))}
                  {stats.workouts.length === 0 && (
                    <div className="text-center py-12 border-2 border-dashed border-white/5 rounded-3xl">
                      <p className="text-zinc-500 font-medium">No sessions logged yet.</p>
                      <button onClick={() => setActiveTab('training')} className="mt-4 text-emerald-500 font-bold text-sm">Start Training</button>
                    </div>
                  )}
                </div>
              </section>
            </motion.div>
          )}

            {activeTab === 'training' && (
              <motion.div 
                key="training"
                initial={{ opacity: 0, x: -20, filter: 'blur(10px)' }}
                animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, x: 20, filter: 'blur(10px)' }}
                transition={{ duration: 0.4, ease: "circOut" }}
                className="space-y-12"
              >
              <div className="flex justify-between items-end">
                <div>
                  <h2 className="text-4xl font-black italic tracking-tighter">TRAINING HUB</h2>
                  <p className="text-zinc-500">AI-optimized micro-cycles for {user?.primary_sport}</p>
                  <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest mt-1">
                    Location: {user?.equipment_access} • Gear: {user?.equipment_list || 'Bodyweight'}
                  </p>
                </div>
                <div className="flex gap-3">
                  <button 
                    onClick={generatePlan}
                    disabled={isGeneratingPlan}
                    className="bg-zinc-900 border border-white/10 text-white font-bold px-6 py-3 rounded-2xl flex items-center gap-2 hover:bg-zinc-800 transition-all disabled:opacity-50"
                  >
                    {isGeneratingPlan ? 'GENERATING...' : 'REGENERATE PLAN'}
                  </button>
                  <button 
                    onClick={() => handleLogWorkout('Strength Training', 45, 8)}
                    className="bg-emerald-500 text-black font-black px-6 py-3 rounded-2xl flex items-center gap-2 hover:bg-emerald-400 transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)]"
                  >
                    <Plus size={20} /> LOG SESSION
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8">
                  <h3 className="text-xl font-black italic mb-6 flex items-center gap-2">
                    <Zap className="text-emerald-500" size={20} /> ACTIVE PLAN
                  </h3>
                  <div className="space-y-6">
                    {trainingPlan.length > 1 && (
                      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                        {trainingPlan.map((dayPlan, idx) => (
                          <button
                            key={idx}
                            onClick={() => setSelectedDayIndex(idx)}
                            className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest whitespace-nowrap transition-all ${
                              selectedDayIndex === idx 
                                ? 'bg-emerald-500 text-black' 
                                : 'bg-zinc-800 text-zinc-500 hover:bg-zinc-700'
                            }`}
                          >
                            {dayPlan.day}
                          </button>
                        ))}
                      </div>
                    )}
                    {trainingPlan.length > 0 ? (
                      [trainingPlan[selectedDayIndex] || trainingPlan[0]].map((dayPlan, i) => (
                        <div key={i}>
                          <div className="border-l-2 border-emerald-500 pl-4 py-1 mb-4">
                            <p className="text-xs font-bold text-emerald-500 uppercase tracking-widest mb-1">Today's Focus: {dayPlan.day}</p>
                            <p className="text-lg font-bold">{dayPlan.focus}</p>
                          </div>
                          <div className="space-y-4">
                            {dayPlan.exercises.map((ex: any, j: number) => (
                              <div key={j} className="flex justify-between items-center p-4 bg-black/40 rounded-xl border border-white/5">
                                <div>
                                  <p className="font-bold">{ex.name}</p>
                                  <p className="text-xs text-zinc-500">{ex.sets} sets × {ex.reps} reps • RPE {ex.rpe}</p>
                                </div>
                                <div className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center">
                                  <ChevronRight size={16} className="text-zinc-700" />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8">
                        <p className="text-zinc-500 mb-4">No plan generated yet.</p>
                        <button 
                          onClick={generatePlan}
                          className="text-emerald-500 font-bold uppercase tracking-widest text-xs"
                        >
                          Generate Your First Plan
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-gradient-to-br from-zinc-900 to-black border border-white/10 rounded-3xl p-8">
                    <h3 className="text-xl font-black italic mb-4">PLATEAU DETECTION</h3>
                    <p className="text-zinc-400 text-sm mb-6">Our engine monitors your 1RM progression. No stalls detected in the last 21 days.</p>
                    <div className="flex items-center gap-4">
                      <div className="flex-1 h-2 bg-black rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 w-[85%]" />
                      </div>
                      <span className="text-xs font-black text-emerald-500">85% OPTIMIZED</span>
                    </div>
                  </div>
                  <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8">
                    <h3 className="text-xl font-black italic mb-4">LOAD PROGRESSION</h3>
                    <p className="text-zinc-400 text-sm mb-4">Based on your last Bench Press session, we suggest:</p>
                    <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl flex items-center justify-between">
                      <span className="font-bold text-emerald-500">+2.5kg</span>
                      <span className="text-xs font-bold uppercase tracking-widest">Next Session</span>
                    </div>
                  </div>

                  <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8">
                    <h3 className="text-xl font-black italic mb-6 flex items-center gap-2">
                      <Zap className="text-emerald-500" size={20} /> PRESET PLANS
                    </h3>
                    <div className="space-y-4">
                      {PRESET_PLANS.map((plan) => (
                        <button 
                          key={plan.id} 
                          onClick={() => setTrainingPlan(plan.days)}
                          className="w-full text-left p-4 bg-black/40 rounded-2xl border border-white/5 hover:border-emerald-500/50 transition-all group"
                        >
                          <div className="flex justify-between items-center">
                            <p className="font-bold group-hover:text-emerald-500 transition-colors">{plan.name}</p>
                            <ChevronRight size={16} className="text-zinc-700 group-hover:text-emerald-500" />
                          </div>
                          <p className="text-[10px] text-zinc-500 mt-1 line-clamp-1">{plan.description}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-xl font-black italic flex items-center gap-2">
                        <Plus className="text-emerald-500" size={20} /> CUSTOM PLANS
                      </h3>
                      <button 
                        onClick={() => setShowPlanBuilder(true)}
                        className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest hover:underline"
                      >
                        CREATE NEW
                      </button>
                    </div>
                    <div className="space-y-4">
                      {customPlans.map((plan, i) => (
                        <div key={i} className="p-4 bg-black/40 rounded-2xl border border-white/5">
                          <p className="font-bold">{plan.name}</p>
                          <p className="text-xs text-zinc-500">{plan.exercises.length} Exercises</p>
                        </div>
                      ))}
                      {customPlans.length === 0 && (
                        <p className="text-center text-zinc-600 text-xs py-4">No custom plans yet.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Plan Builder Modal */}
              <AnimatePresence>
                {showPlanBuilder && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-6"
                  >
                    <motion.div 
                      initial={{ scale: 0.9, y: 20 }}
                      animate={{ scale: 1, y: 0 }}
                      className="bg-zinc-900 border border-white/10 w-full max-w-lg rounded-3xl p-8 space-y-6"
                    >
                      <h3 className="text-2xl font-black italic italic">BUILD CUSTOM PLAN</h3>
                      <div className="space-y-4">
                        <input 
                          type="text" 
                          placeholder="Plan Name (e.g. Leg Day Alpha)" 
                          className="w-full bg-black/40 border border-white/10 p-4 rounded-xl focus:outline-none focus:border-emerald-500"
                          value={newPlan.name}
                          onChange={e => setNewPlan({...newPlan, name: e.target.value})}
                        />
                        <div className="space-y-2">
                          <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Exercises</p>
                          {newPlan.exercises.map((ex, i) => (
                            <div key={i} className="flex gap-2">
                              <input 
                                type="text" 
                                placeholder="Exercise" 
                                className="flex-1 bg-black/20 border border-white/5 p-2 rounded-lg text-sm"
                                value={ex.name}
                                onChange={e => {
                                  const updated = [...newPlan.exercises];
                                  updated[i].name = e.target.value;
                                  setNewPlan({...newPlan, exercises: updated});
                                }}
                              />
                              <input 
                                type="text" 
                                placeholder="Sets" 
                                className="w-16 bg-black/20 border border-white/5 p-2 rounded-lg text-sm"
                                value={ex.sets}
                                onChange={e => {
                                  const updated = [...newPlan.exercises];
                                  updated[i].sets = e.target.value;
                                  setNewPlan({...newPlan, exercises: updated});
                                }}
                              />
                            </div>
                          ))}
                          <button 
                            onClick={() => setNewPlan({...newPlan, exercises: [...newPlan.exercises, { name: '', sets: '', reps: '' }]})}
                            className="w-full py-2 border border-dashed border-white/10 rounded-xl text-xs font-bold text-zinc-500 hover:text-emerald-500 transition-all"
                          >
                            + ADD EXERCISE
                          </button>
                        </div>
                      </div>
                      <div className="flex gap-4">
                        <button 
                          onClick={() => setShowPlanBuilder(false)}
                          className="flex-1 py-4 bg-zinc-800 rounded-2xl font-bold"
                        >
                          CANCEL
                        </button>
                        <button 
                          onClick={saveCustomPlan}
                          className="flex-1 py-4 bg-emerald-500 text-black rounded-2xl font-black"
                        >
                          SAVE PLAN
                        </button>
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

            {activeTab === 'nutrition' && (
              <motion.div 
                key="nutrition"
                initial={{ opacity: 0, x: -20, filter: 'blur(10px)' }}
                animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, x: 20, filter: 'blur(10px)' }}
                transition={{ duration: 0.4, ease: "circOut" }}
                className="space-y-12"
              >
              <div className="flex justify-between items-end">
                <div>
                  <h2 className="text-4xl font-black italic tracking-tighter">FUEL SYSTEM</h2>
                  <p className="text-zinc-500">Precision macro tracking & vision scanning</p>
                </div>
                <button 
                  onClick={startScanner}
                  className="bg-emerald-500 text-black font-black px-6 py-3 rounded-2xl flex items-center gap-2 hover:bg-emerald-400 transition-all"
                >
                  <Camera size={20} /> VISION SCAN
                </button>
              </div>

              {isScanning && (
                <div className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center p-6">
                  <div className="relative w-full max-w-md aspect-[3/4] bg-zinc-900 rounded-3xl overflow-hidden border-2 border-emerald-500">
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                    <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none">
                      <div className="w-full h-full border-2 border-emerald-500/50 rounded-2xl" />
                    </div>
                  </div>
                  <canvas ref={canvasRef} width="640" height="480" className="hidden" />
                  <div className="mt-8 flex gap-4">
                    <button 
                      onClick={() => setIsScanning(false)}
                      className="px-8 py-4 bg-zinc-800 rounded-2xl font-bold"
                    >
                      CANCEL
                    </button>
                    <button 
                      onClick={captureAndAnalyze}
                      className="px-8 py-4 bg-emerald-500 text-black rounded-2xl font-black"
                    >
                      CAPTURE
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                  { label: 'Calories', current: 1840, target: 2840, color: 'emerald' },
                  { label: 'Protein', current: 145, target: 180, color: 'blue' },
                  { label: 'Carbs', current: 210, target: 320, color: 'orange' },
                  { label: 'Fats', current: 55, target: 85, color: 'purple' }
                ].map((m, i) => (
                  <div key={i} className="bg-zinc-900/50 border border-white/5 p-6 rounded-3xl">
                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">{m.label}</p>
                    <p className="text-2xl font-black italic mb-4">{m.current} <span className="text-sm text-zinc-600 font-medium">/ {m.target}g</span></p>
                    <div className="h-1.5 bg-black rounded-full overflow-hidden">
                      <div className={`h-full bg-${m.color}-500`} style={{ width: `${m.target > 0 ? (m.current / m.target) * 100 : 0}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8">
                <h3 className="text-xl font-black italic mb-6">TODAY'S LOG</h3>
                <div className="space-y-4">
                  {stats.meals.map((m, i) => (
                    <div key={i} className="flex justify-between items-center p-4 bg-black/40 rounded-2xl border border-white/5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-zinc-800 rounded-xl flex items-center justify-center">
                          <Utensils size={20} className="text-emerald-500" />
                        </div>
                        <div>
                          <p className="font-bold">{m.name}</p>
                          <p className="text-xs text-zinc-500">{m.calories} kcal • {m.protein}g Protein</p>
                        </div>
                      </div>
                      <div className="w-10 h-10 rounded-full border border-emerald-500/20 flex items-center justify-center text-emerald-500 font-black text-xs">
                        {m.health_score}
                      </div>
                    </div>
                  ))}
                  <button 
                    onClick={() => setShowLogMealModal(true)}
                    className="w-full py-4 border-2 border-dashed border-white/5 rounded-2xl text-zinc-500 font-bold hover:border-emerald-500/50 hover:text-emerald-500 transition-all"
                  >
                    + ADD MEAL MANUALLY
                  </button>
                </div>
              </div>

              <AnimatePresence>
                {showLogMealModal && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-6"
                  >
                    <motion.div 
                      initial={{ scale: 0.9, y: 20 }}
                      animate={{ scale: 1, y: 0 }}
                      className={cn(cardClass, "w-full max-w-md p-8 rounded-[40px] space-y-6")}
                    >
                      <div className="text-center">
                        <h3 className="text-3xl font-black italic uppercase">Fuel Entry</h3>
                        <p className="text-zinc-500 text-xs uppercase tracking-widest mt-1">Manual macro registration</p>
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-1">
                          <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest ml-1">Meal Name</p>
                          <input 
                            type="text" 
                            placeholder="e.g. Post-Workout Shake"
                            className="w-full bg-black/40 border border-white/5 p-4 rounded-2xl focus:outline-none focus:border-emerald-500/50"
                            value={newMealData.name}
                            onChange={e => setNewMealData({...newMealData, name: e.target.value})}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest ml-1">Calories</p>
                            <input 
                              type="number" 
                              className="w-full bg-black/40 border border-white/5 p-4 rounded-2xl focus:outline-none focus:border-emerald-500/50"
                              value={newMealData.calories || ''}
                              onChange={e => setNewMealData({...newMealData, calories: parseInt(e.target.value) || 0})}
                            />
                          </div>
                          <div className="space-y-1">
                            <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest ml-1">Protein (g)</p>
                            <input 
                              type="number" 
                              className="w-full bg-black/40 border border-white/5 p-4 rounded-2xl focus:outline-none focus:border-emerald-500/50"
                              value={newMealData.protein || ''}
                              onChange={e => setNewMealData({...newMealData, protein: parseInt(e.target.value) || 0})}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-4 pt-4">
                        <button 
                          onClick={() => setShowLogMealModal(false)}
                          className="flex-1 px-6 py-4 bg-zinc-800 text-zinc-400 font-black uppercase tracking-widest text-xs rounded-2xl hover:bg-zinc-700 transition-colors"
                        >
                          Cancel
                        </button>
                        <button 
                          onClick={() => handleLogMeal(newMealData)}
                          className="flex-1 px-6 py-4 bg-emerald-500 text-black font-black uppercase tracking-widest text-xs rounded-2xl hover:scale-105 transition-transform"
                        >
                          Log Fuel
                        </button>
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

            {activeTab === 'settings' && (
              <motion.div 
                key="settings"
                initial={{ opacity: 0, x: -20, filter: 'blur(10px)' }}
                animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, x: 20, filter: 'blur(10px)' }}
                transition={{ duration: 0.4, ease: "circOut" }}
                className="max-w-2xl mx-auto space-y-8"
              >
              <div className="text-center">
                <h2 className="text-4xl font-black italic tracking-tighter uppercase mb-2">System Settings</h2>
                <p className="text-zinc-500">Configure your athletic interface</p>
              </div>

              <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8 space-y-8">
                <div className="space-y-4">
                  <h3 className="text-xs font-black text-emerald-500 uppercase tracking-widest">Interface Theme</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {THEMES.map(t => {
                      const isLocked = (user?.level || 0) < (t.levelLock || 1);
                      return (
                        <button
                          key={t.id}
                          disabled={isLocked}
                          onClick={() => updateTheme(t.id)}
                          className={`p-4 rounded-2xl border transition-all text-left relative overflow-hidden group ${isLocked ? 'opacity-40 grayscale cursor-not-allowed border-zinc-800' : user?.theme === t.id ? 'border-emerald-500 bg-emerald-500/10' : 'border-white/5 bg-zinc-900 hover:border-white/20'}`}
                        >
                          <div className="relative z-10">
                            <p className={`text-[10px] font-black uppercase tracking-widest ${user?.theme === t.id ? 'text-emerald-500' : 'text-zinc-400'}`}>{t.name}</p>
                            {t.animated && <span className="text-[8px] bg-emerald-500 text-black px-1.5 py-0.5 rounded-md font-black uppercase mt-1 inline-block">Animated</span>}
                            {isLocked && (
                              <div className="flex items-center gap-1 mt-1 text-[8px] font-black text-zinc-500 uppercase">
                                <Lock size={8} /> Level {t.levelLock}
                              </div>
                            )}
                          </div>
                          <div className="absolute top-0 right-0 w-12 h-12 opacity-20 blur-xl group-hover:opacity-40 transition-opacity" style={{ backgroundColor: t.colors.accent }} />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="h-px bg-white/5" />

                <div className="space-y-4">
                  <h3 className="text-xs font-black text-emerald-500 uppercase tracking-widest">Notifications</h3>
                  <div className="flex items-center justify-between p-4 bg-zinc-900 rounded-2xl border border-white/5">
                    <div>
                      <p className="text-sm font-bold">Push Notifications</p>
                      <p className="text-[10px] text-zinc-500">Get alerts for workouts and meals</p>
                    </div>
                    <button 
                      onClick={requestNotificationPermission}
                      className={`px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${notificationsEnabled ? 'bg-emerald-500 text-black' : 'bg-zinc-800 text-zinc-500'}`}
                    >
                      {notificationsEnabled ? 'Enabled' : 'Enable'}
                    </button>
                  </div>
                </div>

                <div className="h-px bg-white/5" />

                <div className="space-y-4">
                  <h3 className="text-xs font-black text-red-500 uppercase tracking-widest">Danger Zone</h3>
                  <button 
                    onClick={() => {
                      if (confirm("Are you sure? This will reset your digital twin and all progress.")) {
                        localStorage.removeItem('apex_user_id');
                        window.location.reload();
                      }
                    }}
                    className="w-full p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-[10px] font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all"
                  >
                    Reset All Data
                  </button>
                </div>
              </div>
            </motion.div>
          )}

            {activeTab === 'coach' && (
              <motion.div 
                key="coach"
                initial={{ opacity: 0, x: -20, filter: 'blur(10px)' }}
                animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, x: 20, filter: 'blur(10px)' }}
                transition={{ duration: 0.4, ease: "circOut" }}
                className="h-[calc(100vh-200px)] flex flex-col"
              >
              <div className="flex-1 overflow-y-auto space-y-6 pr-4 custom-scrollbar">
                <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-3xl">
                  <h3 className="text-xl font-black italic text-emerald-500 mb-2">APEX COACH AI</h3>
                  <p className="text-sm text-zinc-400">Your 24/7 elite athletic advisor. Ask about training, recovery, or nutrition.</p>
                </div>

                {coachChat.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-4 rounded-2xl ${msg.role === 'user' ? 'bg-emerald-500 text-black font-medium' : 'bg-zinc-900 border border-white/5 text-zinc-300'}`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                {[
                  "How do I improve my vertical jump?",
                  "What should I eat for recovery?",
                  "Explain progressive overload.",
                  "Create a 15min mobility routine."
                ].map((prompt, i) => (
                  <button 
                    key={i}
                    onClick={() => handleCoachQuery(prompt)}
                    className="whitespace-nowrap px-4 py-2 bg-zinc-900 border border-white/5 rounded-xl text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-emerald-500 hover:border-emerald-500/50 transition-all"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <div className="mt-2 relative">
                <input 
                  type="text" 
                  placeholder="Ask Apex Coach..." 
                  className="w-full bg-zinc-900 border border-white/10 p-5 rounded-2xl focus:outline-none focus:border-emerald-500 pr-16"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleCoachQuery((e.target as HTMLInputElement).value);
                      (e.target as HTMLInputElement).value = '';
                    }
                  }}
                />
                <button className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-emerald-500 rounded-xl text-black">
                  <ChevronRight size={24} />
                </button>
              </div>
            </motion.div>
          )}

            {activeTab === 'community' && (
              <motion.div 
                key="community"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="max-w-3xl mx-auto space-y-8 pb-20"
              >
                <div className="text-center">
                  <h2 className="text-4xl font-black italic tracking-tighter uppercase mb-2">Community Feed</h2>
                  <p className="text-zinc-500">Connect with fellow Apex Athletes</p>
                </div>

                {/* Create Post */}
                <div className={cn(cardClass, "p-6 rounded-3xl space-y-4")}>
                  <div className="flex gap-4">
                    <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center font-black text-black text-xs shrink-0">
                      {user?.name?.[0] || 'A'}
                    </div>
                    <textarea 
                      placeholder="Share your progress, athlete..."
                      className="w-full bg-black/20 border border-white/5 rounded-2xl p-4 text-sm focus:outline-none focus:border-emerald-500/50 resize-none h-24 transition-all"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          const content = e.currentTarget.value;
                          if (content.trim()) {
                            const newPost: SocialPost = {
                              id: Date.now().toString(),
                              userName: user?.name || 'Athlete',
                              userLevel: user?.level || 1,
                              content: content.trim(),
                              timestamp: 'Just now',
                              likes: 0,
                              type: 'status'
                            };
                            setSocialPosts([newPost, ...socialPosts]);
                            e.currentTarget.value = '';
                          }
                        }
                      }}
                    />
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest">Press Enter to post</p>
                    <div className="flex gap-2">
                      <button className="p-2 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white transition-colors">
                        <Camera size={16} />
                      </button>
                      <button className="px-6 py-2 bg-emerald-500 text-black font-black text-[10px] uppercase tracking-widest rounded-xl hover:scale-105 transition-transform">
                        Post
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  {socialPosts.map(post => (
                    <motion.div 
                      key={post.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn(cardClass, "p-6 rounded-3xl space-y-4")}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center font-black text-black text-xs">
                            {post.userName[0]}
                          </div>
                          <div>
                            <p className="font-bold text-sm">{post.userName}</p>
                            <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest">Level {post.userLevel}</p>
                          </div>
                        </div>
                        <span className="text-[10px] text-zinc-500 font-bold uppercase">{post.timestamp}</span>
                      </div>
                      <p className={cn("text-sm leading-relaxed", isLight ? "text-zinc-700" : "text-zinc-300")}>{post.content}</p>
                      <div className="flex items-center gap-6 pt-2">
                        <button className="flex items-center gap-2 text-zinc-500 hover:text-emerald-500 transition-colors">
                          <Heart size={16} />
                          <span className="text-xs font-bold">{post.likes}</span>
                        </button>
                        <button className="flex items-center gap-2 text-zinc-500 hover:text-emerald-500 transition-colors">
                          <Share2 size={16} />
                          <span className="text-xs font-bold">Share</span>
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'goals' && (
              <motion.div 
                key="goals"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="max-w-4xl mx-auto space-y-8 pb-20"
              >
                <div className="flex justify-between items-end">
                  <div>
                    <h2 className="text-4xl font-black italic tracking-tighter uppercase mb-2">Goal Center</h2>
                    <p className="text-zinc-500">Track your path to godhood</p>
                  </div>
                  <button 
                    onClick={() => setShowNewGoalModal(true)}
                    className="bg-emerald-500 text-black font-black px-6 py-3 rounded-2xl uppercase tracking-widest text-xs hover:scale-105 transition-transform"
                  >
                    Set New Goal
                  </button>
                </div>

                <AnimatePresence>
                  {showNewGoalModal && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm"
                    >
                      <motion.div 
                        initial={{ scale: 0.9, y: 20 }}
                        animate={{ scale: 1, y: 0 }}
                        exit={{ scale: 0.9, y: 20 }}
                        className={cn(cardClass, "w-full max-w-md p-8 rounded-[40px] space-y-6")}
                      >
                        <div className="text-center">
                          <h3 className="text-3xl font-black italic uppercase">New Objective</h3>
                          <p className="text-zinc-500 text-xs uppercase tracking-widest mt-1">Define your next milestone</p>
                        </div>

                        <div className="space-y-4">
                          <div className="space-y-1">
                            <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest ml-1">Goal Title</p>
                            <input 
                              type="text" 
                              placeholder="e.g. 100kg Bench Press"
                              className="w-full bg-black/40 border border-white/5 p-4 rounded-2xl focus:outline-none focus:border-emerald-500/50"
                              value={newGoal.title}
                              onChange={e => setNewGoal({...newGoal, title: e.target.value})}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                              <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest ml-1">Target Value</p>
                              <input 
                                type="number" 
                                className="w-full bg-black/40 border border-white/5 p-4 rounded-2xl focus:outline-none focus:border-emerald-500/50"
                                value={newGoal.targetValue || ''}
                                onChange={e => setNewGoal({...newGoal, targetValue: parseInt(e.target.value) || 0})}
                              />
                            </div>
                            <div className="space-y-1">
                              <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest ml-1">Unit</p>
                              <input 
                                type="text" 
                                placeholder="kg, reps, etc."
                                className="w-full bg-black/40 border border-white/5 p-4 rounded-2xl focus:outline-none focus:border-emerald-500/50"
                                value={newGoal.unit}
                                onChange={e => setNewGoal({...newGoal, unit: e.target.value})}
                              />
                            </div>
                          </div>
                          <div className="space-y-1">
                            <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest ml-1">Deadline</p>
                            <input 
                              type="date" 
                              className="w-full bg-black/40 border border-white/5 p-4 rounded-2xl focus:outline-none focus:border-emerald-500/50"
                              value={newGoal.deadline}
                              onChange={e => setNewGoal({...newGoal, deadline: e.target.value})}
                            />
                          </div>
                        </div>

                        <div className="flex gap-4 pt-4">
                          <button 
                            onClick={() => setShowNewGoalModal(false)}
                            className="flex-1 px-6 py-4 bg-zinc-800 text-zinc-400 font-black uppercase tracking-widest text-xs rounded-2xl hover:bg-zinc-700 transition-colors"
                          >
                            Cancel
                          </button>
                          <button 
                            onClick={() => {
                              if (newGoal.title && newGoal.targetValue) {
                                setGoals([...goals, { ...newGoal, id: Date.now().toString(), currentValue: 0 }]);
                                setShowNewGoalModal(false);
                                setNewGoal({ title: '', targetValue: 0, unit: '', category: 'strength', deadline: '' });
                              }
                            }}
                            className="flex-1 px-6 py-4 bg-emerald-500 text-black font-black uppercase tracking-widest text-xs rounded-2xl hover:scale-105 transition-transform"
                          >
                            Activate
                          </button>
                        </div>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {goals.map(goal => (
                    <div key={goal.id} className={cn(cardClass, "p-8 rounded-[40px] space-y-6 relative overflow-hidden")}>
                      <div className="flex justify-between items-start relative z-10">
                        <div>
                          <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] mb-1">{goal.category}</p>
                          <h3 className="text-2xl font-black italic uppercase">{goal.title}</h3>
                        </div>
                        <TrendingUp size={24} className="text-emerald-500/50" />
                      </div>
                      
                      <div className="space-y-2 relative z-10">
                        <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
                          <span className="text-zinc-500">Progress</span>
                          <span>{goal.currentValue} / {goal.targetValue} {goal.unit}</span>
                        </div>
                        <div className="h-3 bg-black/40 rounded-full overflow-hidden border border-white/5">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${(goal.currentValue / goal.targetValue) * 100}%` }}
                            className="h-full bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]"
                          />
                        </div>
                      </div>

                      <div className="flex justify-between items-center pt-4 border-t border-white/5 relative z-10">
                        <div className="flex items-center gap-2 text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                          <Clock size={12} />
                          <span>Deadline: {goal.deadline}</span>
                        </div>
                        <button className="text-emerald-500 text-[10px] font-black uppercase tracking-widest hover:underline">
                          Update
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
            {activeTab === 'inventory' && (
              <motion.div 
                key="inventory"
                initial={{ opacity: 0, x: -20, filter: 'blur(10px)' }}
                animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, x: 20, filter: 'blur(10px)' }}
                transition={{ duration: 0.4, ease: "circOut" }}
                className="space-y-8"
              >
              <div className="text-center">
                <h2 className="text-5xl font-black italic tracking-tighter uppercase mb-2">Inventory</h2>
                <p className="text-zinc-500">Unlocked items, features, and gear</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8">
                  <h3 className="text-xl font-black italic mb-6 flex items-center gap-2 uppercase">
                    <Package className="text-emerald-500" size={20} /> Unlocked Gear & Items
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {REWARDS_ROADMAP.filter(r => r.type === 'item' && (user?.level || 1) >= r.level).map((item, i) => (
                      <div key={i} className="p-4 bg-black/40 rounded-2xl border border-emerald-500/20 flex flex-col items-center text-center group hover:border-emerald-500 transition-all">
                        <span className="text-3xl mb-2 group-hover:scale-110 transition-transform">{item.icon}</span>
                        <p className="text-xs font-bold uppercase tracking-tighter">{item.name}</p>
                        <p className="text-[8px] text-zinc-500 mt-1 uppercase">Unlocked at Lvl {item.level}</p>
                      </div>
                    ))}
                    {REWARDS_ROADMAP.filter(r => r.type === 'item' && (user?.level || 1) < r.level).map((item, i) => (
                      <div key={i} className="p-4 bg-zinc-900/20 rounded-2xl border border-white/5 flex flex-col items-center text-center opacity-40 grayscale">
                        <Lock className="text-zinc-700 mb-2" size={24} />
                        <p className="text-xs font-bold uppercase tracking-tighter">{item.name}</p>
                        <p className="text-[8px] text-zinc-500 mt-1 uppercase">Lvl {item.level}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8">
                  <h3 className="text-xl font-black italic mb-6 flex items-center gap-2 uppercase">
                    <UserIcon className="text-emerald-500" size={20} /> Godly Profile Pictures
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    {REWARDS_ROADMAP.filter(r => r.type === 'pfp' && (user?.level || 1) >= r.level).map((pfp, i) => (
                      <div key={i} className="p-4 bg-black/40 rounded-2xl border border-emerald-500/20 flex flex-col items-center text-center group hover:border-emerald-500 transition-all">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-500/20 to-purple-500/20 flex items-center justify-center text-4xl mb-2 group-hover:scale-110 transition-transform">
                          {pfp.icon}
                        </div>
                        <p className="text-xs font-bold uppercase tracking-tighter">{pfp.name}</p>
                        <p className="text-[8px] text-zinc-500 mt-1 uppercase">Unlocked at Lvl {pfp.level}</p>
                      </div>
                    ))}
                    {REWARDS_ROADMAP.filter(r => r.type === 'pfp' && (user?.level || 1) < r.level).map((pfp, i) => (
                      <div key={i} className="p-4 bg-zinc-900/20 rounded-2xl border border-white/5 flex flex-col items-center text-center opacity-40 grayscale">
                        <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center mb-2">
                          <Lock className="text-zinc-700" size={24} />
                        </div>
                        <p className="text-xs font-bold uppercase tracking-tighter">{pfp.name}</p>
                        <p className="text-[8px] text-zinc-500 mt-1 uppercase">Lvl {pfp.level}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8">
                  <h3 className="text-xl font-black italic mb-6 flex items-center gap-2 uppercase">
                    <Zap className="text-emerald-500" size={20} /> Unlocked Features & Auras
                  </h3>
                  <div className="space-y-4">
                    {REWARDS_ROADMAP.filter(r => (r.type === 'feature' || r.type === 'aura') && (user?.level || 1) >= r.level).map((feature, i) => (
                      <div key={i} className="p-4 bg-black/40 rounded-2xl border border-emerald-500/20 flex items-center gap-4">
                        <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-xl">
                          {feature.icon}
                        </div>
                        <div>
                          <p className="font-bold uppercase text-sm tracking-tight">{feature.name}</p>
                          <p className="text-[10px] text-zinc-500">{feature.description}</p>
                        </div>
                      </div>
                    ))}
                    {REWARDS_ROADMAP.filter(r => (r.type === 'feature' || r.type === 'aura') && (user?.level || 1) < r.level).map((feature, i) => (
                      <div key={i} className="p-4 bg-zinc-900/20 rounded-2xl border border-white/5 flex items-center gap-4 opacity-40 grayscale">
                        <div className="w-10 h-10 bg-zinc-800 rounded-xl flex items-center justify-center">
                          <Lock size={16} className="text-zinc-600" />
                        </div>
                        <div>
                          <p className="font-bold uppercase text-sm tracking-tight">{feature.name}</p>
                          <p className="text-[10px] text-zinc-500">Unlock at Level {feature.level}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

            {activeTab === 'history' && (
              <motion.div 
                key="history"
                initial={{ opacity: 0, x: -20, filter: 'blur(10px)' }}
                animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, x: 20, filter: 'blur(10px)' }}
                transition={{ duration: 0.4, ease: "circOut" }}
                className="space-y-8"
              >
              <div className="text-center">
                <h2 className="text-5xl font-black italic tracking-tighter uppercase mb-2">Battle Logs</h2>
                <p className="text-zinc-500">Your complete training history and performance data</p>
              </div>

              <div className="bg-zinc-900/50 border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
                <div className="p-6 border-b border-white/5 bg-zinc-900/80 flex justify-between items-center">
                  <h3 className="text-sm font-black uppercase tracking-widest text-emerald-500">Workout History</h3>
                  <div className="flex gap-2">
                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 text-[10px] font-black rounded-full uppercase">
                      {stats.workouts.length} Sessions
                    </span>
                  </div>
                </div>
                <div className="divide-y divide-white/5">
                  {stats.workouts.length > 0 ? (
                    stats.workouts.map((workout, i) => (
                      <div key={i} className="p-6 hover:bg-white/5 transition-colors group">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-zinc-800 rounded-2xl flex items-center justify-center border border-white/5 group-hover:border-emerald-500/50 transition-colors">
                              <Dumbbell size={20} className="text-emerald-500" />
                            </div>
                            <div>
                              <p className="font-black italic uppercase tracking-tight text-lg">{workout.type}</p>
                              <div className="flex items-center gap-3 mt-1">
                                <span className="flex items-center gap-1 text-[10px] font-bold text-zinc-500 uppercase">
                                  <Clock size={10} /> {workout.duration} MIN
                                </span>
                                <span className="w-1 h-1 bg-zinc-800 rounded-full" />
                                <span className="text-[10px] font-bold text-zinc-500 uppercase">
                                  {new Date(workout.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-black italic tracking-tighter text-emerald-500">+{workout.xp_earned} XP</p>
                            <div className="flex items-center justify-end gap-1 mt-1">
                              {[...Array(5)].map((_, idx) => (
                                <div 
                                  key={idx} 
                                  className={`w-1.5 h-1.5 rounded-full ${idx < Math.ceil(workout.intensity / 2) ? 'bg-emerald-500' : 'bg-zinc-800'}`} 
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-20 text-center">
                      <div className="w-16 h-16 bg-zinc-900 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/5">
                        <History size={32} className="text-zinc-700" />
                      </div>
                      <p className="text-zinc-500 font-bold uppercase text-xs tracking-widest">No battle logs found</p>
                      <button 
                        onClick={() => setActiveTab('training')}
                        className="mt-6 px-6 py-2 bg-emerald-500 text-black font-black italic uppercase text-xs rounded-full hover:scale-105 transition-transform"
                      >
                        Start First Session
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

            {activeTab === 'leaderboard' && (
            <motion.div 
              key="leaderboard"
              initial={{ opacity: 0, x: -20, filter: 'blur(10px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: 20, filter: 'blur(10px)' }}
              transition={{ duration: 0.4, ease: "circOut" }}
              className="max-w-4xl mx-auto space-y-12"
            >
              <div className="text-center">
                <h2 className="text-5xl font-black italic tracking-tighter uppercase mb-2">Global Rankings</h2>
                <p className="text-zinc-500">Compete with elite athletes worldwide</p>
              </div>

              <div className="bg-zinc-900/50 border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
                <table className="w-full text-left">
                  <thead className="bg-zinc-900/80 border-b border-white/5">
                    <tr>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-zinc-500">Rank</th>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-zinc-500">Athlete</th>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-zinc-500">Level</th>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-zinc-500">XP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {leaderboard.map((entry, i) => (
                      <tr key={i} className={`group hover:bg-white/5 transition-colors ${entry.name === user?.name ? 'bg-emerald-500/5' : ''}`}>
                        <td className="p-6">
                          <span className={`text-xl font-black italic ${i < 3 ? 'text-emerald-500' : 'text-zinc-500'}`}>#{i + 1}</span>
                        </td>
                        <td className="p-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-zinc-800 border border-white/10 flex items-center justify-center text-xl">
                              {i === 0 ? '👑' : i === 1 ? '🥈' : i === 2 ? '🥉' : '👤'}
                            </div>
                            <div>
                              <p className="font-bold uppercase tracking-tight">{entry.name}</p>
                              <p className="text-[10px] text-zinc-500 font-bold uppercase">{entry.primary_sport}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-6">
                          <span className="font-black italic text-lg">Lvl {entry.level}</span>
                        </td>
                        <td className="p-6">
                          <span className="font-bold text-zinc-400">{entry.xp.toLocaleString()} XP</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'roadmap' && (
              <motion.div 
                key="roadmap"
                initial={{ opacity: 0, x: -20, filter: 'blur(10px)' }}
                animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, x: 20, filter: 'blur(10px)' }}
                transition={{ duration: 0.4, ease: "circOut" }}
                className="max-w-4xl mx-auto space-y-12"
              >
                <div className="text-center">
                  <h2 className="text-5xl font-black italic tracking-tighter uppercase mb-2">Progression Roadmap</h2>
                  <p className="text-zinc-500">Your path to Level 100 Grandmaster status</p>
                </div>

              <div className="relative max-w-2xl mx-auto">
                {/* Vertical Line */}
                <div className="absolute left-1/2 top-0 bottom-0 w-px bg-zinc-800 -translate-x-1/2 hidden md:block" />
                
                <div className="space-y-12 relative">
                  {REWARDS_ROADMAP.map((reward, i) => {
                    const isUnlocked = (user?.level || 1) >= reward.level;
                    return (
                      <motion.div 
                        key={i}
                        initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className={`flex items-center gap-8 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}
                      >
                        <div className="flex-1 hidden md:block" />
                        
                        <div className={`w-12 h-12 rounded-full border-2 flex items-center justify-center z-10 bg-black transition-all duration-500 ${isUnlocked ? 'border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.4)]' : 'border-zinc-800'}`}>
                          <span className={isUnlocked ? 'grayscale-0' : 'grayscale opacity-30'}>{reward.icon}</span>
                        </div>

                        <div className={`flex-1 bg-zinc-900/50 border p-6 rounded-3xl transition-all ${isUnlocked ? 'border-emerald-500/30' : 'border-white/5 opacity-50'}`}>
                          <div className="flex justify-between items-start mb-2">
                            <span className={`text-[10px] font-black uppercase tracking-widest ${isUnlocked ? 'text-emerald-500' : 'text-zinc-600'}`}>Level {reward.level}</span>
                            <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase ${
                              reward.type === 'badge' ? 'bg-blue-500/10 text-blue-400' : 
                              reward.type === 'rank' ? 'bg-purple-500/10 text-purple-400' : 
                              reward.type === 'pfp' ? 'bg-emerald-500/10 text-emerald-400 shadow-[0_0_5px_rgba(16,185,129,0.3)]' :
                              reward.type === 'aura' ? 'bg-yellow-500/10 text-yellow-400 shadow-[0_0_10px_rgba(234,179,8,0.3)]' :
                              'bg-orange-500/10 text-orange-400'
                            }`}>
                              {reward.type}
                            </span>
                          </div>
                          <h4 className="text-xl font-black italic">{reward.name}</h4>
                          <p className="text-sm text-zinc-500 mt-1">{reward.description}</p>
                          {!isUnlocked && (
                            <div className="mt-4 h-1 bg-zinc-800 rounded-full overflow-hidden">
                              <div className="h-full bg-zinc-700" style={{ width: `${Math.min(100, ((user?.level || 1) / reward.level) * 100)}%` }} />
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Navigation */}
      <nav className={`fixed bottom-0 left-0 right-0 ${isLight ? 'bg-white/90 border-zinc-200' : 'bg-black/95 border-white/5'} backdrop-blur-2xl border-t pb-8 pt-4 px-4 z-50`}>
        <div className="max-w-xl mx-auto grid grid-cols-5 items-center">
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center gap-1.5 transition-all duration-300 ${activeTab === 'dashboard' ? 'text-emerald-500 scale-110' : isLight ? 'text-zinc-400 hover:text-zinc-600' : 'text-zinc-500 hover:text-zinc-300'}`}
          >
            <div className={`p-2 rounded-xl transition-colors ${activeTab === 'dashboard' ? 'bg-emerald-500/10' : ''}`}>
              <BarChart3 size={20} />
            </div>
            <span className="text-[8px] font-black uppercase tracking-[0.15em]">Stats</span>
          </motion.button>
          
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveTab('training')}
            className={`flex flex-col items-center gap-1.5 transition-all duration-300 ${activeTab === 'training' ? 'text-emerald-500 scale-110' : isLight ? 'text-zinc-400 hover:text-zinc-600' : 'text-zinc-500 hover:text-zinc-300'}`}
          >
            <div className={`p-2 rounded-xl transition-colors ${activeTab === 'training' ? 'bg-emerald-500/10' : ''}`}>
              <Dumbbell size={20} />
            </div>
            <span className="text-[8px] font-black uppercase tracking-[0.15em]">Train</span>
          </motion.button>

          <div className="flex justify-center -mt-12 relative z-[60]">
            <motion.button 
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setShowQuickActions(!showQuickActions)}
              className="w-16 h-16 bg-emerald-500 text-black rounded-full shadow-[0_0_30px_rgba(16,185,129,0.5)] flex items-center justify-center hover:scale-110 active:scale-95 transition-all group"
            >
              <Plus size={32} className={`transition-transform duration-300 ${showQuickActions ? 'rotate-45' : ''}`} />
            </motion.button>
            
            <AnimatePresence>
              {showQuickActions && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.5, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.5, y: 20 }}
                  className="absolute bottom-20 flex flex-col items-center gap-4"
                >
                  <motion.button 
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => { setActiveTab('training'); setShowQuickActions(false); }}
                    className="w-12 h-12 bg-zinc-900 border border-white/10 rounded-full flex items-center justify-center shadow-xl hover:bg-emerald-500 hover:text-black transition-all"
                  >
                    <Dumbbell size={20} />
                  </motion.button>
                  <motion.button 
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => { setActiveTab('nutrition'); setShowQuickActions(false); }}
                    className="w-12 h-12 bg-zinc-900 border border-white/10 rounded-full flex items-center justify-center shadow-xl hover:bg-emerald-500 hover:text-black transition-all"
                  >
                    <Utensils size={20} />
                  </motion.button>
                  <motion.button 
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => { setActiveTab('coach'); setShowQuickActions(false); }}
                    className="w-12 h-12 bg-zinc-900 border border-white/10 rounded-full flex items-center justify-center shadow-xl hover:bg-emerald-500 hover:text-black transition-all"
                  >
                    <MessageSquare size={20} />
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveTab('community')}
            className={`flex flex-col items-center gap-1.5 transition-all duration-300 ${activeTab === 'community' ? 'text-emerald-500 scale-110' : isLight ? 'text-zinc-400 hover:text-zinc-600' : 'text-zinc-500 hover:text-zinc-300'}`}
          >
            <div className={`p-2 rounded-xl transition-colors ${activeTab === 'community' ? 'bg-emerald-500/10' : ''}`}>
              <Users size={20} />
            </div>
            <span className="text-[8px] font-black uppercase tracking-[0.15em]">Social</span>
          </motion.button>
          
          <div className="relative group flex flex-col items-center">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`flex flex-col items-center gap-1.5 transition-all duration-300 ${['goals', 'inventory', 'leaderboard', 'roadmap', 'coach'].includes(activeTab) ? 'text-emerald-500 scale-110' : isLight ? 'text-zinc-400 hover:text-zinc-600' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              <div className={`p-2 rounded-xl transition-colors ${['goals', 'inventory', 'leaderboard', 'roadmap', 'coach'].includes(activeTab) ? 'bg-emerald-500/10' : ''}`}>
                <MoreHorizontal size={20} />
              </div>
              <span className="text-[8px] font-black uppercase tracking-[0.15em]">More</span>
            </motion.button>
            
            {/* Popover Menu */}
            <div className={`absolute bottom-full right-0 mb-6 w-52 ${isLight ? 'bg-white/95 border-zinc-200 shadow-xl' : 'bg-zinc-900/95 border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)]'} backdrop-blur-xl border rounded-3xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform translate-y-4 group-hover:translate-y-0 p-2 z-50`}>
              <div className="grid grid-cols-1 gap-1">
                <button 
                  onClick={() => setActiveTab('nutrition')}
                  className={`flex items-center gap-3 p-3.5 rounded-2xl transition-all ${activeTab === 'nutrition' ? 'bg-emerald-500 text-black font-black' : isLight ? 'hover:bg-zinc-100 text-zinc-500' : 'hover:bg-white/5 text-zinc-400'}`}
                >
                  <Utensils size={16} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Nutrition</span>
                </button>
                <button 
                  onClick={() => setActiveTab('history')}
                  className={`flex items-center gap-3 p-3.5 rounded-2xl transition-all ${activeTab === 'history' ? 'bg-emerald-500 text-black font-black' : isLight ? 'hover:bg-zinc-100 text-zinc-500' : 'hover:bg-white/5 text-zinc-400'}`}
                >
                  <History size={16} />
                  <span className="text-[10px] font-black uppercase tracking-widest">History</span>
                </button>
                <button 
                  onClick={() => setActiveTab('coach')}
                  className={`flex items-center gap-3 p-3.5 rounded-2xl transition-all ${activeTab === 'coach' ? 'bg-emerald-500 text-black font-black' : isLight ? 'hover:bg-zinc-100 text-zinc-500' : 'hover:bg-white/5 text-zinc-400'}`}
                >
                  <MessageSquare size={16} />
                  <span className="text-[10px] font-black uppercase tracking-widest">AI Coach</span>
                </button>
                <button 
                  onClick={() => setActiveTab('goals')}
                  className={`flex items-center gap-3 p-3.5 rounded-2xl transition-all ${activeTab === 'goals' ? 'bg-emerald-500 text-black font-black' : isLight ? 'hover:bg-zinc-100 text-zinc-500' : 'hover:bg-white/5 text-zinc-400'}`}
                >
                  <Flag size={16} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Goals</span>
                </button>
                <button 
                  onClick={() => setActiveTab('inventory')}
                  className={`flex items-center gap-3 p-3.5 rounded-2xl transition-all ${activeTab === 'inventory' ? 'bg-emerald-500 text-black font-black' : isLight ? 'hover:bg-zinc-100 text-zinc-500' : 'hover:bg-white/5 text-zinc-400'}`}
                >
                  <Package size={16} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Gear</span>
                </button>
                <button 
                  onClick={() => setActiveTab('leaderboard')}
                  className={`flex items-center gap-3 p-3.5 rounded-2xl transition-all ${activeTab === 'leaderboard' ? 'bg-emerald-500 text-black font-black' : isLight ? 'hover:bg-zinc-100 text-zinc-500' : 'hover:bg-white/5 text-zinc-400'}`}
                >
                  <Trophy size={16} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Ranks</span>
                </button>
                <button 
                  onClick={() => setActiveTab('roadmap')}
                  className={`flex items-center gap-3 p-3.5 rounded-2xl transition-all ${activeTab === 'roadmap' ? 'bg-emerald-500 text-black font-black' : isLight ? 'hover:bg-zinc-100 text-zinc-500' : 'hover:bg-white/5 text-zinc-400'}`}
                >
                  <Target size={16} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Roadmap</span>
                </button>
                <button 
                  onClick={() => setActiveTab('settings')}
                  className={`flex items-center gap-3 p-3.5 rounded-2xl transition-all ${activeTab === 'settings' ? 'bg-emerald-500 text-black font-black' : isLight ? 'hover:bg-zinc-100 text-zinc-500' : 'hover:bg-white/5 text-zinc-400'}`}
                >
                  <Settings size={16} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Settings</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </div>
  );
}
