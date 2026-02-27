
export const PRESET_PLANS = [
  {
    id: 'owners-plan',
    name: "Owner's Plan",
    description: "A comprehensive 7-day athletic performance and injury prevention cycle.",
    days: [
      {
        day: "Monday",
        focus: "Legs + Hips + Core (Explosive Power)",
        exercises: [
          { name: "Bodyweight Squats", sets: 4, reps: "15", rpe: 7 },
          { name: "Jump Squats", sets: 4, reps: "6-8", rpe: 9 },
          { name: "Forward Lunges", sets: 3, reps: "12 each", rpe: 7 },
          { name: "Hip Thrusts (floor)", sets: 3, reps: "15", rpe: 8 },
          { name: "Standing Calf Raises", sets: 4, reps: "25", rpe: 8 },
          { name: "Plank", sets: 3, reps: "45s", rpe: 7 },
          { name: "Leg Raises", sets: 3, reps: "15", rpe: 7 }
        ]
      },
      {
        day: "Tuesday",
        focus: "Chest + Shoulders + Triceps (Athletic Upper Body)",
        exercises: [
          { name: "Dumbbell Floor Press", sets: 4, reps: "12", rpe: 8 },
          { name: "Dumbbell Shoulder Press", sets: 3, reps: "12", rpe: 8 },
          { name: "Lateral Raises", sets: 3, reps: "15", rpe: 7 },
          { name: "Overhead Triceps Extension", sets: 3, reps: "12", rpe: 7 },
          { name: "Bench Dips", sets: 3, reps: "12-15", rpe: 8 },
          { name: "Russian Twists", sets: 3, reps: "20", rpe: 6 }
        ]
      },
      {
        day: "Wednesday",
        focus: "Back + Biceps + Forearms (Posture/Injury Prevention)",
        exercises: [
          { name: "Dumbbell Rows", sets: 4, reps: "12", rpe: 8 },
          { name: "Reverse Fly", sets: 3, reps: "15", rpe: 7 },
          { name: "Bicep Curls", sets: 3, reps: "12", rpe: 7 },
          { name: "Hammer Curls", sets: 3, reps: "12", rpe: 7 },
          { name: "Farmer's Walk", sets: 3, reps: "30s", rpe: 9 },
          { name: "Superman Hold", sets: 3, reps: "30s", rpe: 6 }
        ]
      },
      {
        day: "Thursday",
        focus: "Control + Stability + Hamstrings (Injury Prevention)",
        exercises: [
          { name: "Split Squats (slow tempo)", sets: 3, reps: "12 each", rpe: 8 },
          { name: "Dumbbell Romanian Deadlift", sets: 3, reps: "15", rpe: 8 },
          { name: "Reverse Lunges (controlled)", sets: 3, reps: "12 each", rpe: 7 },
          { name: "Side Lunges / Lateral Squats", sets: 3, reps: "12", rpe: 7 },
          { name: "Single-Leg Calf Raises", sets: 3, reps: "15 each", rpe: 8 },
          { name: "Copenhagen Side Plank", sets: 3, reps: "20-25s", rpe: 9 },
          { name: "Dead Bug (slow)", sets: 3, reps: "12 each", rpe: 6 },
          { name: "Hamstring Isometric Hold", sets: 3, reps: "25s each", rpe: 8 }
        ]
      },
      {
        day: "Friday",
        focus: "Legs + Hips + Core (Reinforcement)",
        exercises: [
          { name: "Bodyweight Squats", sets: 4, reps: "15", rpe: 7 },
          { name: "Jump Squats", sets: 4, reps: "6-8", rpe: 9 },
          { name: "Forward Lunges", sets: 3, reps: "12 each", rpe: 7 },
          { name: "Hip Thrusts", sets: 3, reps: "15", rpe: 8 },
          { name: "Standing Calf Raises", sets: 4, reps: "25", rpe: 8 },
          { name: "Plank", sets: 3, reps: "45s", rpe: 7 },
          { name: "Leg Raises", sets: 3, reps: "15", rpe: 7 }
        ]
      },
      {
        day: "Saturday",
        focus: "Speed + Agility + Athletic Core",
        exercises: [
          { name: "High Knees (fast)", sets: 3, reps: "30s", rpe: 9 },
          { name: "Quick Feet (in place)", sets: 3, reps: "20s", rpe: 9 },
          { name: "Skater Jumps", sets: 3, reps: "12 each", rpe: 8 },
          { name: "Broad Jumps", sets: 4, reps: "5", rpe: 9 },
          { name: "Dead Bug", sets: 3, reps: "12", rpe: 6 },
          { name: "Bird Dog", sets: 3, reps: "10 each", rpe: 5 },
          { name: "Plank with Shoulder Taps", sets: 3, reps: "20 taps", rpe: 7 }
        ]
      },
      {
        day: "Sunday",
        focus: "Active Recovery (Mandatory)",
        exercises: [
          { name: "Light Walk / Easy Jog", sets: 1, reps: "15-20 min", rpe: 3 },
          { name: "Hamstring Stretch", sets: 1, reps: "5 min", rpe: 2 },
          { name: "Hip Flexor Stretch", sets: 1, reps: "5 min", rpe: 2 },
          { name: "Calf & Ankle Mobility", sets: 1, reps: "5 min", rpe: 2 },
          { name: "Deep Breathing", sets: 1, reps: "5 min", rpe: 1 }
        ]
      }
    ]
  },
  {
    id: 'hypertrophy-max',
    name: "Hypertrophy Max",
    description: "Focused on maximum muscle volume and growth across all major groups.",
    days: [
      {
        day: "Push Day",
        focus: "Chest, Shoulders, Triceps",
        exercises: [
          { name: "Incline DB Press", sets: 4, reps: "10-12", rpe: 8 },
          { name: "Overhead Press", sets: 3, reps: "8-10", rpe: 9 },
          { name: "Chest Flys", sets: 3, reps: "15", rpe: 7 },
          { name: "Tricep Pushdowns", sets: 4, reps: "12-15", rpe: 8 }
        ]
      }
    ]
  },
  {
    id: 'fat-burner-blitz',
    name: "Fat Burner Blitz",
    description: "High-intensity interval training designed to maximize caloric burn.",
    days: [
      {
        day: "HIIT Session",
        focus: "Full Body Metabolic Conditioning",
        exercises: [
          { name: "Burpees", sets: 5, reps: "45s on / 15s off", rpe: 10 },
          { name: "Mountain Climbers", sets: 5, reps: "45s on / 15s off", rpe: 9 },
          { name: "Kettlebell Swings", sets: 5, reps: "20 reps", rpe: 8 },
          { name: "Box Jumps", sets: 4, reps: "10 reps", rpe: 9 }
        ]
      }
    ]
  },
  {
    id: 'yoga-mobility',
    name: "Yoga & Mobility",
    description: "Enhance range of motion and accelerate recovery through deep stretching.",
    days: [
      {
        day: "Flow Day",
        focus: "Full Body Flexibility",
        exercises: [
          { name: "Sun Salutations", sets: 5, reps: "Flow", rpe: 4 },
          { name: "Downward Dog Hold", sets: 3, reps: "60s", rpe: 3 },
          { name: "Pigeon Pose", sets: 2, reps: "90s each", rpe: 5 },
          { name: "Child's Pose", sets: 1, reps: "3 min", rpe: 1 }
        ]
      }
    ]
  }
];
