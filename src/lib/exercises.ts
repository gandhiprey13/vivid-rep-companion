import barbellSquat from "@/assets/exercises/barbell-squat.jpg";
import benchPress from "@/assets/exercises/bench-press.jpg";
import bicepCurl from "@/assets/exercises/bicep-curl.jpg";
import bicycleCrunch from "@/assets/exercises/bicycle-crunch.jpg";
import burpee from "@/assets/exercises/burpee.jpg";
import deadlift from "@/assets/exercises/deadlift.jpg";
import gluteBridge from "@/assets/exercises/glute-bridge.jpg";
import jumpingJack from "@/assets/exercises/jumping-jack.jpg";
import latPulldown from "@/assets/exercises/lat-pulldown.jpg";
import lunge from "@/assets/exercises/lunge.jpg";
import mountainClimber from "@/assets/exercises/mountain-climber.jpg";
import plank from "@/assets/exercises/plank.jpg";
import pushUp from "@/assets/exercises/push-up.jpg";
import shoulderPress from "@/assets/exercises/shoulder-press.jpg";
import squat from "@/assets/exercises/squat.jpg";
import coverCardio from "@/assets/workouts/cardio.jpg";
import coverCore from "@/assets/workouts/core.jpg";
import coverFullBody from "@/assets/workouts/full-body.jpg";
import coverGym from "@/assets/workouts/gym.jpg";
import coverLegs from "@/assets/workouts/legs.jpg";
import coverUpper from "@/assets/workouts/upper.jpg";

export type Place = "home" | "gym";
export const AREAS = ["Upper body", "Core", "Legs", "Cardio"] as const;
export type Area = (typeof AREAS)[number];

export interface Exercise {
  id: string;
  name: string;
  place: Place;
  area: Area;
  image: string;
  cue: string;
  steps: string[];
}

export interface WorkoutItem {
  exerciseId: string;
  /** Timed move, in seconds. */
  seconds?: number;
  /** Counted move: reps per set. */
  reps?: number;
  sets?: number;
}

export interface Workout {
  id: string;
  name: string;
  place: Place;
  tagline: string;
  image: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  rounds: number;
  /** Rest between moves, in seconds. */
  rest: number;
  items: WorkoutItem[];
}

export const EXERCISES: Exercise[] = [
  {
    id: "push-up",
    name: "Push-up",
    place: "home",
    area: "Upper body",
    image: pushUp,
    cue: "Body in one straight line.",
    steps: [
      "Hands under shoulders, legs straight behind you.",
      "Lower your chest until it almost touches the floor.",
      "Push back up without letting your hips sag.",
    ],
  },
  {
    id: "squat",
    name: "Squat",
    place: "home",
    area: "Legs",
    image: squat,
    cue: "Chest up, weight in your heels.",
    steps: [
      "Stand with feet shoulder-width apart.",
      "Sit back and down until thighs are level with the floor.",
      "Drive through your heels to stand tall.",
    ],
  },
  {
    id: "plank",
    name: "Plank",
    place: "home",
    area: "Core",
    image: plank,
    cue: "Squeeze your stomach and glutes.",
    steps: [
      "Rest on forearms and toes, elbows under shoulders.",
      "Keep head, hips and heels in one line.",
      "Breathe steadily and hold.",
    ],
  },
  {
    id: "lunge",
    name: "Lunge",
    place: "home",
    area: "Legs",
    image: lunge,
    cue: "Front knee stays over your ankle.",
    steps: [
      "Step one foot forward.",
      "Lower until both knees bend to 90 degrees.",
      "Push back to standing and switch legs.",
    ],
  },
  {
    id: "burpee",
    name: "Burpee",
    place: "home",
    area: "Cardio",
    image: burpee,
    cue: "Move fast, land soft.",
    steps: [
      "Drop your hands to the floor and jump your feet back.",
      "Do one push-up, then jump your feet to your hands.",
      "Jump up with arms overhead.",
    ],
  },
  {
    id: "mountain-climber",
    name: "Mountain climber",
    place: "home",
    area: "Core",
    image: mountainClimber,
    cue: "Hips low, knees quick.",
    steps: [
      "Start in a high plank.",
      "Drive one knee toward your chest.",
      "Switch legs quickly, like running on the spot.",
    ],
  },
  {
    id: "jumping-jack",
    name: "Jumping jack",
    place: "home",
    area: "Cardio",
    image: jumpingJack,
    cue: "Stay light on your toes.",
    steps: [
      "Stand tall with arms by your sides.",
      "Jump feet wide while raising arms overhead.",
      "Jump back to the start and repeat.",
    ],
  },
  {
    id: "glute-bridge",
    name: "Glute bridge",
    place: "home",
    area: "Legs",
    image: gluteBridge,
    cue: "Squeeze at the top.",
    steps: [
      "Lie on your back, knees bent, feet flat.",
      "Lift your hips until knees, hips and shoulders line up.",
      "Lower slowly and repeat.",
    ],
  },
  {
    id: "bicycle-crunch",
    name: "Bicycle crunch",
    place: "home",
    area: "Core",
    image: bicycleCrunch,
    cue: "Twist from the ribs, not the neck.",
    steps: [
      "Lie on your back with hands behind your head.",
      "Bring one elbow toward the opposite knee.",
      "Switch sides in a smooth pedalling motion.",
    ],
  },
  {
    id: "bench-press",
    name: "Bench press",
    place: "gym",
    area: "Upper body",
    image: benchPress,
    cue: "Shoulder blades pinned to the bench.",
    steps: [
      "Lie on the bench with eyes under the bar.",
      "Lower the bar to mid-chest with control.",
      "Press up until your arms are straight.",
    ],
  },
  {
    id: "deadlift",
    name: "Deadlift",
    place: "gym",
    area: "Legs",
    image: deadlift,
    cue: "Flat back, bar close to your legs.",
    steps: [
      "Stand with the bar over the middle of your feet.",
      "Hinge at the hips and grip the bar.",
      "Stand up by pushing the floor away, then lower with control.",
    ],
  },
  {
    id: "shoulder-press",
    name: "Shoulder press",
    place: "gym",
    area: "Upper body",
    image: shoulderPress,
    cue: "Ribs down, no leaning back.",
    steps: [
      "Hold dumbbells at shoulder height.",
      "Press them overhead until arms are straight.",
      "Lower slowly back to your shoulders.",
    ],
  },
  {
    id: "lat-pulldown",
    name: "Lat pulldown",
    place: "gym",
    area: "Upper body",
    image: latPulldown,
    cue: "Pull with your elbows, not your hands.",
    steps: [
      "Grip the bar wider than your shoulders.",
      "Pull it down to your upper chest.",
      "Let it rise slowly until arms are straight.",
    ],
  },
  {
    id: "bicep-curl",
    name: "Bicep curl",
    place: "gym",
    area: "Upper body",
    image: bicepCurl,
    cue: "Elbows glued to your sides.",
    steps: [
      "Stand holding dumbbells, palms facing forward.",
      "Curl the weights up to your shoulders.",
      "Lower slowly all the way down.",
    ],
  },
  {
    id: "barbell-squat",
    name: "Barbell squat",
    place: "gym",
    area: "Legs",
    image: barbellSquat,
    cue: "Brace before every rep.",
    steps: [
      "Rest the bar across your upper back.",
      "Sit down between your hips until thighs are level.",
      "Drive up, keeping your chest tall.",
    ],
  },
];

const EXERCISE_BY_ID = new Map(EXERCISES.map((e) => [e.id, e]));

export function getExercise(id: string): Exercise {
  const exercise = EXERCISE_BY_ID.get(id);
  if (!exercise) throw new Error(`Unknown exercise: ${id}`);
  return exercise;
}

export const WORKOUTS: Workout[] = [
  {
    id: "full-body-ignite",
    name: "Full Body Ignite",
    place: "home",
    tagline: "Every muscle, zero equipment.",
    image: coverFullBody,
    level: "Intermediate",
    rounds: 2,
    rest: 20,
    items: [
      { exerciseId: "squat", seconds: 40 },
      { exerciseId: "push-up", seconds: 40 },
      { exerciseId: "lunge", seconds: 40 },
      { exerciseId: "plank", seconds: 40 },
      { exerciseId: "burpee", seconds: 30 },
    ],
  },
  {
    id: "core-crusher",
    name: "Core Crusher",
    place: "home",
    tagline: "A strong middle in ten minutes.",
    image: coverCore,
    level: "Beginner",
    rounds: 2,
    rest: 15,
    items: [
      { exerciseId: "plank", seconds: 40 },
      { exerciseId: "bicycle-crunch", seconds: 40 },
      { exerciseId: "mountain-climber", seconds: 30 },
      { exerciseId: "glute-bridge", seconds: 40 },
    ],
  },
  {
    id: "leg-day-burn",
    name: "Leg Day Burn",
    place: "home",
    tagline: "Quads, glutes and calves on fire.",
    image: coverLegs,
    level: "Intermediate",
    rounds: 3,
    rest: 20,
    items: [
      { exerciseId: "squat", seconds: 45 },
      { exerciseId: "lunge", seconds: 45 },
      { exerciseId: "glute-bridge", seconds: 45 },
    ],
  },
  {
    id: "push-and-hold",
    name: "Push & Hold",
    place: "home",
    tagline: "Chest, shoulders and arms.",
    image: coverUpper,
    level: "Advanced",
    rounds: 3,
    rest: 20,
    items: [
      { exerciseId: "push-up", seconds: 40 },
      { exerciseId: "plank", seconds: 45 },
      { exerciseId: "mountain-climber", seconds: 30 },
    ],
  },
  {
    id: "cardio-blast",
    name: "Cardio Blast",
    place: "home",
    tagline: "Short, sweaty, done.",
    image: coverCardio,
    level: "Intermediate",
    rounds: 3,
    rest: 15,
    items: [
      { exerciseId: "jumping-jack", seconds: 40 },
      { exerciseId: "burpee", seconds: 30 },
      { exerciseId: "mountain-climber", seconds: 30 },
    ],
  },
  {
    id: "iron-foundations",
    name: "Iron Foundations",
    place: "gym",
    tagline: "The three big lifts.",
    image: coverGym,
    level: "Intermediate",
    rounds: 1,
    rest: 75,
    items: [
      { exerciseId: "barbell-squat", reps: 8, sets: 3 },
      { exerciseId: "bench-press", reps: 8, sets: 3 },
      { exerciseId: "deadlift", reps: 6, sets: 3 },
    ],
  },
  {
    id: "push-day",
    name: "Push Day",
    place: "gym",
    tagline: "Chest and shoulders.",
    image: benchPress,
    level: "Intermediate",
    rounds: 1,
    rest: 60,
    items: [
      { exerciseId: "bench-press", reps: 10, sets: 3 },
      { exerciseId: "shoulder-press", reps: 10, sets: 3 },
    ],
  },
  {
    id: "pull-day",
    name: "Pull Day",
    place: "gym",
    tagline: "Back and biceps.",
    image: latPulldown,
    level: "Beginner",
    rounds: 1,
    rest: 60,
    items: [
      { exerciseId: "lat-pulldown", reps: 12, sets: 3 },
      { exerciseId: "deadlift", reps: 8, sets: 2 },
      { exerciseId: "bicep-curl", reps: 12, sets: 3 },
    ],
  },
  {
    id: "leg-power",
    name: "Leg Power",
    place: "gym",
    tagline: "Heavy legs, strong base.",
    image: barbellSquat,
    level: "Advanced",
    rounds: 1,
    rest: 75,
    items: [
      { exerciseId: "barbell-squat", reps: 8, sets: 4 },
      { exerciseId: "deadlift", reps: 6, sets: 3 },
    ],
  },
];
