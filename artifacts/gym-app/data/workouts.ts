import type { Exercise } from '@/types';

export const EXERCISES: Exercise[] = [
  // CHEST
  { id: 'e1', name: 'Barbell Bench Press', category: 'chest', muscleGroup: 'Pectorals', difficulty: 'intermediate', sets: 4, reps: '8-10', description: 'Lie on bench, lower bar to chest and press up.', tips: ['Keep shoulder blades retracted', 'Control the descent', 'Feet flat on floor'] },
  { id: 'e2', name: 'Push-Up', category: 'chest', muscleGroup: 'Pectorals, Triceps', difficulty: 'beginner', sets: 3, reps: '15-20', description: 'Classic bodyweight chest exercise.', tips: ['Keep core tight', 'Full range of motion', 'Elbows at 45°'] },
  { id: 'e3', name: 'Incline Dumbbell Press', category: 'chest', muscleGroup: 'Upper Pectorals', difficulty: 'intermediate', sets: 3, reps: '10-12', description: 'Targets upper chest with incline bench angle.', tips: ['Set bench 30-45°', 'Arch naturally', 'Squeeze at top'] },
  { id: 'e4', name: 'Cable Fly', category: 'chest', muscleGroup: 'Pectorals', difficulty: 'beginner', sets: 3, reps: '12-15', description: 'Isolation movement for chest width.', tips: ['Slight elbow bend', 'Think hugging a tree', 'Full stretch at bottom'] },

  // BACK
  { id: 'e5', name: 'Pull-Up', category: 'back', muscleGroup: 'Latissimus Dorsi', difficulty: 'intermediate', sets: 4, reps: '6-10', description: 'Upper body compound pulling movement.', tips: ['Depress shoulder blades', 'Chin over bar', 'Avoid swinging'] },
  { id: 'e6', name: 'Barbell Row', category: 'back', muscleGroup: 'Rhomboids, Lats', difficulty: 'intermediate', sets: 4, reps: '8-10', description: 'Horizontal pulling compound movement.', tips: ['Hinge at hips', 'Pull to lower chest', 'Keep back flat'] },
  { id: 'e7', name: 'Lat Pulldown', category: 'back', muscleGroup: 'Latissimus Dorsi', difficulty: 'beginner', sets: 3, reps: '10-12', description: 'Machine-assisted vertical pull.', tips: ['Wide grip', 'Pull to upper chest', 'Lean back slightly'] },
  { id: 'e8', name: 'Deadlift', category: 'back', muscleGroup: 'Entire Posterior Chain', difficulty: 'advanced', sets: 4, reps: '5-6', description: 'King of all lifts. Full body compound.', tips: ['Bar over mid-foot', 'Brace core hard', 'Push floor away'] },

  // LEGS
  { id: 'e9', name: 'Barbell Squat', category: 'legs', muscleGroup: 'Quadriceps, Glutes', difficulty: 'intermediate', sets: 4, reps: '8-10', description: 'Foundational lower body movement.', tips: ['Depth to parallel', 'Knees track over toes', 'Stay upright'] },
  { id: 'e10', name: 'Leg Press', category: 'legs', muscleGroup: 'Quadriceps', difficulty: 'beginner', sets: 4, reps: '12-15', description: 'Machine-based quad-dominant push.', tips: ['Feet shoulder width', 'No locking knees', 'Full depth'] },
  { id: 'e11', name: 'Romanian Deadlift', category: 'legs', muscleGroup: 'Hamstrings, Glutes', difficulty: 'intermediate', sets: 3, reps: '10-12', description: 'Hip hinge for posterior chain.', tips: ['Push hips back', 'Slight knee bend', 'Bar stays close'] },
  { id: 'e12', name: 'Walking Lunges', category: 'legs', muscleGroup: 'Quads, Glutes', difficulty: 'beginner', sets: 3, reps: '12/leg', description: 'Unilateral leg training movement.', tips: ['Long stride', 'Back knee nearly touches', 'Torso upright'] },

  // SHOULDERS
  { id: 'e13', name: 'Overhead Press', category: 'shoulders', muscleGroup: 'Deltoids', difficulty: 'intermediate', sets: 4, reps: '8-10', description: 'Vertical push for shoulder mass.', tips: ['Grip just outside shoulder', 'Press overhead fully', 'No lower back arch'] },
  { id: 'e14', name: 'Lateral Raise', category: 'shoulders', muscleGroup: 'Medial Deltoid', difficulty: 'beginner', sets: 3, reps: '12-15', description: 'Isolation for shoulder width.', tips: ['Lead with elbows', 'Slight forward lean', 'Control descent'] },
  { id: 'e15', name: 'Face Pull', category: 'shoulders', muscleGroup: 'Rear Deltoids, Rotator Cuff', difficulty: 'beginner', sets: 3, reps: '15-20', description: 'Rear delt and rotator cuff health.', tips: ['Pull to face level', 'External rotate at end', 'Use lighter weight'] },

  // ARMS
  { id: 'e16', name: 'Barbell Curl', category: 'arms', muscleGroup: 'Biceps', difficulty: 'beginner', sets: 3, reps: '10-12', description: 'Classic bicep builder.', tips: ['Don\'t swing', 'Full range of motion', 'Squeeze at top'] },
  { id: 'e17', name: 'Tricep Pushdown', category: 'arms', muscleGroup: 'Triceps', difficulty: 'beginner', sets: 3, reps: '12-15', description: 'Cable isolation for triceps.', tips: ['Elbows pinned to sides', 'Extend fully', 'Slow return'] },
  { id: 'e18', name: 'Hammer Curl', category: 'arms', muscleGroup: 'Biceps, Brachialis', difficulty: 'beginner', sets: 3, reps: '10-12', description: 'Neutral grip curl for arm thickness.', tips: ['Neutral grip throughout', 'Control movement', 'Alternate arms'] },
  { id: 'e19', name: 'Skull Crusher', category: 'arms', muscleGroup: 'Triceps', difficulty: 'intermediate', sets: 3, reps: '10-12', description: 'Lying tricep extension.', tips: ['Lower to forehead', 'Keep upper arms vertical', 'Controlled movement'] },

  // ABS
  { id: 'e20', name: 'Plank', category: 'abs', muscleGroup: 'Core', difficulty: 'beginner', sets: 3, reps: '30-60s', description: 'Core stability movement.', tips: ['Straight line head to heels', 'Engage glutes', 'Breathe normally'] },
  { id: 'e21', name: 'Hanging Leg Raise', category: 'abs', muscleGroup: 'Lower Abs', difficulty: 'advanced', sets: 3, reps: '10-15', description: 'Challenging lower ab isolator.', tips: ['Control swing', 'Full range of motion', 'Posterior pelvic tilt'] },
  { id: 'e22', name: 'Cable Crunch', category: 'abs', muscleGroup: 'Rectus Abdominis', difficulty: 'beginner', sets: 3, reps: '15-20', description: 'Weighted ab crunch.', tips: ['Round spine', 'Contract at bottom', 'Controlled return'] },

  // CARDIO
  { id: 'e23', name: 'Treadmill Run', category: 'cardio', muscleGroup: 'Full Body', difficulty: 'beginner', sets: 1, reps: '20-30min', description: 'Steady state cardiovascular training.', tips: ['Warm up at walk pace', 'Maintain good posture', 'Land mid-foot'] },
  { id: 'e24', name: 'Rowing Machine', category: 'cardio', muscleGroup: 'Back, Arms, Legs', difficulty: 'intermediate', sets: 1, reps: '15-20min', description: 'Full body low-impact cardio.', tips: ['Drive with legs first', 'Lean back slightly', 'Pull to lower chest'] },
  { id: 'e25', name: 'Battle Ropes', category: 'cardio', muscleGroup: 'Arms, Core', difficulty: 'advanced', sets: 5, reps: '30s on/30s off', description: 'High intensity conditioning.', tips: ['Anchor at chest height', 'Small fast waves', 'Core stays tight'] },

  // FULL BODY
  { id: 'e26', name: 'Burpee', category: 'full_body', muscleGroup: 'Full Body', difficulty: 'intermediate', sets: 4, reps: '10-15', description: 'High intensity full body exercise.', tips: ['Explosive jump', 'Chest to floor', 'Keep breathing'] },
  { id: 'e27', name: 'Kettlebell Swing', category: 'full_body', muscleGroup: 'Posterior Chain', difficulty: 'intermediate', sets: 4, reps: '15-20', description: 'Hip-hinge power movement.', tips: ['Hinge not squat', 'Snap hips forcefully', 'Arms guide the bell'] },
];
