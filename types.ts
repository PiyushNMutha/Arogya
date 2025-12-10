export enum HealthStatus {
  Normal = 'Normal',
  Caution = 'Caution',
  Warning = 'Warning',
}

export interface DailyMetric {
  time: string;
  value: number;
}

export interface HealthData {
  heartRateHistory: DailyMetric[];
  sleepHistory: DailyMetric[];
  steps: number;
  caloriesBurned: number;
  activeMinutes: number; // New field
  lastSleepDuration: number; // hours
  restingHeartRate: number;
  deviceConnected?: string | null;
  lastSync?: string;
}

export interface UserGoals {
  steps: number;
  sleep: number;
  activeMinutes: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  attachment?: string; // Base64 image
}

export interface MealPlan {
  breakfast: string;
  lunch: string;
  dinner: string;
  snack: string;
  totalCalories: number;
  macros: {
    protein: string;
    carbs: string;
    fats: string;
  }
}