export type UserRole = 'admin' | 'member';

export type SubscriptionPlan = {
  id: string;
  name: string;
  duration: number;
  price: number;
  benefits: string[];
};

export type MemberStatus = 'active' | 'expired' | 'suspended';

export type Member = {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  height: number;
  weight: number;
  membershipId: string;
  joinDate: string;
  emergencyContact: string;
  medicalNotes: string;
  planId: string;
  subscriptionStart: string;
  subscriptionEnd: string;
  status: MemberStatus;
  goals: Goal[];
  measurements: Measurement[];
  updatedAt?: string;
};

export type GoalType = 'weight_loss' | 'weight_gain' | 'muscle_gain' | 'fat_loss' | 'strength' | 'endurance';

export type Goal = {
  id: string;
  type: GoalType;
  targetValue: number;
  currentValue: number;
  unit: string;
  note?: string;
};

export type Measurement = {
  id: string;
  date: string;
  weight: number;
  chest?: number;
  waist?: number;
  arms?: number;
  thighs?: number;
  bodyFat?: number;
};

export type ExerciseCategory = 'chest' | 'back' | 'legs' | 'shoulders' | 'arms' | 'abs' | 'cardio' | 'full_body';

export type Exercise = {
  id: string;
  name: string;
  category: ExerciseCategory;
  muscleGroup: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  sets: number;
  reps: string;
  description: string;
  tips: string[];
};

export type ChallengeType = 'pushups' | 'weight_loss' | 'attendance' | 'squat' | 'running' | 'custom';

export type ChallengeParticipant = {
  memberId: string;
  memberName: string;
  progress: number;
  joinedAt: string;
};

export type Challenge = {
  id: string;
  name: string;
  description: string;
  type: ChallengeType;
  target: number;
  unit: string;
  reward: string;
  startDate: string;
  endDate: string;
  participants: ChallengeParticipant[];
  updatedAt?: string;
};

export type AttendanceRecord = {
  id: string;
  memberId: string;
  date: string;
  checkInTime: string;
  updatedAt?: string;
};

export type NutritionLog = {
  id: string;
  memberId: string;
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  water: number;
  updatedAt?: string;
};
