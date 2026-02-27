import { Type } from "@google/genai";

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  unlockedAt: number;
}

export interface User {
  id: number;
  name: string;
  age: number;
  gender: string;
  height: number;
  weight: number;
  primary_sport: string;
  skill_tier: string;
  equipment_access: string;
  equipment_list: string;
  goal: string;
  xp: number;
  level: number;
  streak: number;
  badges?: string; // JSON string of Badge[]
  theme?: string;
  recovery_score?: number;
  hydration_ml?: number;
  hydration_goal?: number;
  sleep_data?: string; // JSON string of SleepData[]
  body_metrics?: string; // JSON string of BodyMetric[]
  personal_records?: string; // JSON string of PersonalRecord[]
  supplements?: string; // JSON string of Supplement[]
}

export interface Goal {
  id: string;
  title: string;
  targetValue: number;
  currentValue: number;
  unit: string;
  deadline: string;
  category: 'strength' | 'weight' | 'endurance' | 'consistency' | 'recovery' | 'mental';
}

export interface SleepData {
  date: string;
  duration: number; // minutes
  quality: number; // 0-100
  deepSleep: number; // minutes
  remSleep: number; // minutes
}

export interface BodyMetric {
  date: string;
  weight: number;
  bodyFat?: number;
  muscleMass?: number;
  photos?: string[]; // base64 or urls
}

export interface PersonalRecord {
  exercise: string;
  value: number;
  unit: string;
  date: string;
}

export interface Supplement {
  id: string;
  name: string;
  dosage: string;
  timing: string;
  taken: boolean;
}

export interface GlobalChallenge {
  id: string;
  title: string;
  participants: number;
  daysLeft: number;
  progress: number;
  reward: string;
}

export interface MindfulnessSession {
  id: string;
  title: string;
  duration: number; // minutes
  type: 'breathwork' | 'meditation' | 'focus';
  xpReward: number;
}

export interface SocialPost {
  id: string;
  userName: string;
  userLevel: number;
  content: string;
  timestamp: string;
  likes: number;
  type: 'achievement' | 'workout' | 'status';
}

export const THEMES = [
  { id: 'midnight', name: 'Midnight Noir', colors: { bg: '#000000', accent: '#10B981', secondary: '#18181B' }, levelLock: 1 },
  { id: 'cyberpunk', name: 'Neon Strike', colors: { bg: '#050505', accent: '#F472B6', secondary: '#1E1B4B' }, levelLock: 5 },
  { id: 'solar', name: 'Solar Flare', colors: { bg: '#0C0A09', accent: '#F59E0B', secondary: '#451A03' }, levelLock: 15 },
  { id: 'oceanic', name: 'Deep Abyss', colors: { bg: '#020617', accent: '#38BDF8', secondary: '#1E293B' }, levelLock: 25 },
  { id: 'emerald', name: 'Emerald Peak', colors: { bg: '#064E3B', accent: '#34D399', secondary: '#065F46' }, levelLock: 35 },
  { id: 'godly', name: 'Godly Ascension', colors: { bg: '#0A0A0A', accent: '#F59E0B', secondary: '#78350F' }, animated: true, levelLock: 100 },
  { id: 'mystic', name: 'Mystic Void', colors: { bg: '#050505', accent: '#A855F7', secondary: '#3B0764' }, animated: true, levelLock: 150 },
  { id: 'nebula', name: 'Nebula Drift', colors: { bg: '#020617', accent: '#EC4899', secondary: '#4C1D95' }, animated: true, levelLock: 200 },
  { id: 'supernova', name: 'Supernova', colors: { bg: '#0A0A0A', accent: '#EF4444', secondary: '#7C2D12' }, animated: true, levelLock: 300 },
  { id: 'void', name: 'Eternal Void', colors: { bg: '#000000', accent: '#FFFFFF', secondary: '#111111' }, animated: true, levelLock: 500 },
  { id: 'light', name: 'Pure Luminous', colors: { bg: '#F8FAFC', accent: '#10B981', secondary: '#E2E8F0' }, levelLock: 1 },
];

export interface Workout {
  id: number;
  user_id: number;
  date: string;
  type: string;
  duration: number;
  intensity: number;
  xp_earned: number;
}

export interface Meal {
  id: number;
  user_id: number;
  date: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  health_score: number;
}

export const XP_TABLE = {
  WORKOUT: 100,
  MEAL_LOG: 50,
  MACRO_GOAL: 30,
  STREAK_BASE: 10,
  PB: 200,
  CHALLENGE: 500,
};

export const LEVEL_TITLES = [
  { min: 1, max: 10, title: "Rookie", focus: "Consistency", color: "text-zinc-400" },
  { min: 11, max: 20, title: "Challenger", focus: "Intensity", color: "text-blue-400" },
  { min: 21, max: 30, title: "Elite", focus: "Mastery", color: "text-emerald-400" },
  { min: 31, max: 40, title: "Legend", focus: "Community", color: "text-purple-400" },
  { min: 41, max: 50, title: "Mythic", focus: "Legacy", color: "text-orange-400" },
  { min: 51, max: 100, title: "Titan", focus: "Dominance", color: "text-red-400" },
  { min: 101, max: 250, title: "Immortal", focus: "Eternity", color: "text-cyan-400" },
  { min: 251, max: 500, title: "Apex", focus: "Perfection", color: "text-yellow-400" },
  { min: 501, max: 999, title: "Grandmaster", focus: "Godhood", color: "text-white shadow-[0_0_10px_white]" },
  { min: 1000, max: 1000, title: "Apex God", focus: "Omnipotence", color: "text-emerald-500 shadow-[0_0_20px_#10B981]" },
];

export interface PerformanceData {
  exercise: string;
  currentMax: number;
  projectedMax: number;
  daysToGoal: number;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  type: 'daily' | 'weekly' | 'legendary';
  progress: number;
  target: number;
  completed: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  level: number;
  xp: number;
  isUser: boolean;
  primary_sport?: string;
}

export interface Reward {
  level: number;
  type: 'badge' | 'rank' | 'feature' | 'item' | 'pfp' | 'title' | 'aura';
  name: string;
  description: string;
  icon: string;
}

export const REWARDS_ROADMAP: Reward[] = [
  { level: 1, type: 'rank', name: 'Rookie', description: 'Start your journey as an Apex Athlete.', icon: '👶' },
  { level: 2, type: 'feature', name: 'Daily Motivation', description: 'Unlock daily AI-generated motivational quotes.', icon: '💡' },
  { level: 3, type: 'badge', name: 'Early Bird', description: 'For those who start their journey early.', icon: '🌅' },
  { level: 5, type: 'feature', name: 'Neon Strike Theme', description: 'Unlock the Cyberpunk-inspired Neon Strike theme.', icon: '🌃' },
  { level: 5, type: 'badge', name: 'Rookie Rising', description: 'Unlock the first milestone badge.', icon: '🌱' },
  { level: 7, type: 'feature', name: 'Macro Calculator', description: 'Unlock precision macro-nutrient calculation.', icon: '🧮' },
  { level: 11, type: 'rank', name: 'Challenger', description: 'Ascend to the Challenger tier. Unlock basic vision scanning.', icon: '⚔️' },
  { level: 12, type: 'badge', name: 'Consistent Core', description: 'Your core stability is becoming legendary.', icon: '🧱' },
  { level: 15, type: 'feature', name: 'Solar Flare Theme', description: 'Unlock the intense Solar Flare theme.', icon: '☀️' },
  { level: 15, type: 'feature', name: 'Advanced Analytics', description: 'Unlock deep-dive performance charts.', icon: '📊' },
  { level: 20, type: 'badge', name: 'Beast Mode', description: 'You have unleashed the beast within.', icon: '🦁' },
  { level: 21, type: 'rank', name: 'Elite', description: 'Join the top 10% of athletes. Unlock custom training plans.', icon: '💎' },
  { level: 25, type: 'feature', name: 'Deep Abyss Theme', description: 'Unlock the mysterious Deep Abyss theme.', icon: '🌊' },
  { level: 30, type: 'badge', name: 'Marathon Mind', description: 'Endurance is your second nature.', icon: '🏃' },
  { level: 31, type: 'rank', name: 'Legend', description: 'Become a legend in the ecosystem. Unlock community challenges.', icon: '🌟' },
  { level: 35, type: 'feature', name: 'Emerald Peak Theme', description: 'Unlock the lush Emerald Peak theme.', icon: '🌲' },
  { level: 40, type: 'badge', name: 'Shadow Warrior', description: 'Master of the silent grind.', icon: '🥷' },
  { level: 41, type: 'rank', name: 'Mythic', description: 'Your performance is now mythic. Unlock biomechanical analysis.', icon: '🔥' },
  { level: 50, type: 'badge', name: 'Titan Spirit', description: 'A badge for the truly dedicated.', icon: '🏔️' },
  { level: 51, type: 'rank', name: 'Titan', description: 'A Titan of industry and sport. Unlock exclusive gear recommendations.', icon: '🏔️' },
  { level: 60, type: 'badge', name: 'Olympian Dream', description: 'The spirit of the games lives in you.', icon: '🏛️' },
  { level: 70, type: 'badge', name: 'Phoenix Rising', description: 'Always rising from the ashes of defeat.', icon: '🐦' },
  { level: 75, type: 'feature', name: 'Neural Coaching', description: 'Unlock real-time AI voice coaching during workouts.', icon: '🧠' },
  { level: 80, type: 'badge', name: 'Apex Predator', description: 'Top of the food chain.', icon: '🦅' },
  { level: 90, type: 'badge', name: 'Unstoppable Force', description: 'Nothing can stand in your way.', icon: '🌪️' },
  { level: 101, type: 'rank', name: 'Immortal', description: 'Your legacy is eternal. Unlock the golden avatar skin.', icon: '♾️' },
  { level: 100, type: 'rank', name: 'Godly Ascension', description: 'Ascend to Godly status. Unlock the Godly Outfit and Aura.', icon: '👑' },
  { level: 150, type: 'badge', name: 'Eternal Flame', description: 'Your passion never fades.', icon: '🔥' },
  { level: 175, type: 'feature', name: 'Holographic UI', description: 'Unlock the futuristic holographic interface theme.', icon: '🟦' },
  { level: 200, type: 'feature', name: 'Nebula Drift Theme', description: 'Unlock the cosmic Nebula Drift theme.', icon: '🌌' },
  { level: 251, type: 'rank', name: 'Apex', description: 'The pinnacle of your sport. Unlock global leaderboard priority.', icon: '🦅' },
  { level: 300, type: 'feature', name: 'Supernova Theme', description: 'Unlock the explosive Supernova theme.', icon: '💥' },
  { level: 300, type: 'badge', name: 'Starlight Voyager', description: 'Reaching for the stars.', icon: '✨' },
  { level: 400, type: 'badge', name: 'Void Walker', description: 'Master of the unknown.', icon: '🕳️' },
  { level: 500, type: 'feature', name: 'Eternal Void Theme', description: 'Unlock the ultimate Eternal Void theme.', icon: '🌑' },
  { level: 501, type: 'rank', name: 'Grandmaster', description: 'The ultimate athletic status. Unlock the Mythic Titan badge.', icon: '👑' },
  { level: 700, type: 'feature', name: 'Time Warp Training', description: 'Unlock AI-simulated training in different time-flow states.', icon: '⏳' },
  { level: 750, type: 'feature', name: 'Quantum Training', description: 'Unlock AI-simulated future performance projections.', icon: '⚛️' },
  { level: 751, type: 'badge', name: 'Quantum Master', description: 'Master of time and space.', icon: '⚛️' },
  { level: 1000, type: 'rank', name: 'Apex God', description: 'The peak of human performance. Unlock the Universe avatar aura.', icon: '🌌' },
  { level: 1100, type: 'title', name: 'Universal Architect', description: 'A title for those who build worlds with their will.', icon: '🏗️' },
  { level: 1250, type: 'feature', name: 'Reality Simulation', description: 'Unlock AI-simulated reality training modules.', icon: '🕶️' },
];
