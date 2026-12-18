export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Master';

export type StationId =
  | 'pantry'
  | 'prep'
  | 'range'
  | 'oven'
  | 'fryer'
  | 'plating'
  | 'pass';

export type CookMethod = 'range' | 'oven' | 'fryer' | 'cold';

export type DishCategory =
  | 'Amuse-Bouche'
  | 'Hors d’Oeuvre'
  | 'Soup'
  | 'Salad'
  | 'Seafood'
  | 'Pasta & Risotto'
  | 'Meat & Poultry'
  | 'Vegetarian'
  | 'Sauce & Side'
  | 'Dessert';

export interface Recipe {
  id: number;
  name: string;
  category: DishCategory;
  difficulty: Difficulty;
  cookMethod: CookMethod;
  /** Target station order after pantry/prep */
  steps: StationId[];
  /** Cook time in seconds (gameplay scaled) */
  cookTimeSec: number;
  /** Target display temperature in Celsius for oven/fryer/range screen */
  targetTempC: number;
  /** Number of chop taps required */
  chopCount: number;
  /** Service patience timer in seconds */
  patienceSec: number;
  /** Base menu price ($) */
  price: number;
  /** Short ingredient list */
  ingredients: string[];
  /** Finishing garnish */
  garnish: string;
  /** Visual plate color hex for 3D dish prop */
  colorHex: number;
  /** Accent sauce/garnish color hex */
  accentHex: number;
  /** Short culinary note */
  note: string;
}

export type OrderStage =
  | 'queued'
  | 'to_pantry'
  | 'to_prep'
  | 'chopping'
  | 'to_cook'
  | 'cooking'
  | 'ready_to_pull'
  | 'burnt'
  | 'to_plating'
  | 'to_pass'
  | 'served';

export interface ActiveOrder {
  orderId: string;
  tableNumber: number;
  recipe: Recipe;
  createdAt: number;
  patienceMax: number;
  patienceLeft: number;
  /** 0..1 progress of current active step */
  stepIndex: number;
  stage: OrderStage;
  chopProgress: number; // 0..chopCount
  cookElapsed: number;
  cookQuality: number; // 0..1 (1 = perfect)
}

export interface GraphicsSettings {
  tevEnabled: boolean;
  tevContrast: number;
  cacaoEnabled: boolean;
  cacaoStrength: number;
  minnaertStrength: number;
  sssStrength: number;
  pointLightsEnabled: boolean;
  clothPhysicsEnabled: boolean;
  audioMuted: boolean;
  cameraMode: 'chase' | 'overview' | 'station' | 'dining';
}

export interface StationInfo {
  id: StationId;
  label: string;
  shortLabel: string;
  x: number;
  z: number;
  interactRadius: number;
  faceAngle: number;
  description: string;
}

export type GamePhase = 'title' | 'playing' | 'paused' | 'shift_end';

export interface HudSnapshot {
  phase: GamePhase;
  cash: number;
  stars: number; // 0..5
  servedCount: number;
  failedCount: number;
  streak: number;
  bestCash: number;
  shiftTimeLeft: number;
  shiftMode: 'shift' | 'endless';
  activeOrders: ActiveOrder[];
  selectedOrderId: string | null;
  playerX: number;
  playerZ: number;
  nearbyStation: StationId | null;
  carriedItem: string | null;
  carriedStage: string | null;
  cookFeedback: { label: string; tone: 'gold' | 'green' | 'red' } | null;
  ovenTempC: number;
  fryerTimerSec: number;
  burnerPower: number;
  lastServedText: string | null;
  difficultyFilter: 'All' | Difficulty;
  cookActive: {
    station: StationId;
    recipeName: string;
    progress: number; // 0..1.35
    goldenStart: number;
    goldenEnd: number;
    tempC: number;
    remainingSec: number;
    isOvercooked: boolean;
  } | null;
  chopActive: {
    recipeName: string;
    done: number;
    total: number;
  } | null;
}

export const STATIONS: Record<StationId, StationInfo> = {
  pantry: {
    id: 'pantry',
    label: 'Cold Pantry',
    shortLabel: 'Pantry',
    x: -10.5,
    z: -14.2,
    interactRadius: 3.4,
    faceAngle: Math.PI,
    description: 'Walk-in glass larder and dry store',
  },
  prep: {
    id: 'prep',
    label: 'Prep Block',
    shortLabel: 'Prep',
    x: -5.2,
    z: -10.2,
    interactRadius: 3.3,
    faceAngle: 0,
    description: 'Walnut butcher block for knife work',
  },
  range: {
    id: 'range',
    label: 'French Range',
    shortLabel: 'Range',
    x: 0.0,
    z: -16.8,
    interactRadius: 3.5,
    faceAngle: Math.PI,
    description: 'Six-burner brass stove and sauté line',
  },
  oven: {
    id: 'oven',
    label: 'Deck Ovens',
    shortLabel: 'Oven',
    x: 6.8,
    z: -16.8,
    interactRadius: 3.5,
    faceAngle: Math.PI,
    description: 'Dual convection ovens with live thermal screen',
  },
  fryer: {
    id: 'fryer',
    label: 'Fryer Bay',
    shortLabel: 'Fryer',
    x: 11.4,
    z: -13.0,
    interactRadius: 3.4,
    faceAngle: Math.PI / 2,
    description: 'Twin precision fryers with digital timers',
  },
  plating: {
    id: 'plating',
    label: 'Plating Line',
    shortLabel: 'Plate',
    x: 4.5,
    z: -9.8,
    interactRadius: 3.3,
    faceAngle: 0,
    description: 'Carrara marble finishing & garnish counter',
  },
  pass: {
    id: 'pass',
    label: 'The Pass',
    shortLabel: 'Pass',
    x: 0.0,
    z: -5.8,
    interactRadius: 3.8,
    faceAngle: 0,
    description: 'Heated service pass and brass bell',
  },
};

export const STATION_ORDER: StationId[] = [
  'pantry',
  'prep',
  'range',
  'oven',
  'fryer',
  'plating',
  'pass',
];
