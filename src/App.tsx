import { useEffect, useRef, useState } from 'react';
import { GameHUD } from './components/GameHUD';
import { RecipeBookModal } from './components/RecipeBookModal';
import { RestaurantGameEngine } from './game/engine';
import { Difficulty, GraphicsSettings, HudSnapshot } from './game/types';

const INITIAL_GRAPHICS: GraphicsSettings = {
  tevEnabled: true,
  tevContrast: 1.12,
  cacaoEnabled: true,
  cacaoStrength: 0.65,
  minnaertStrength: 0.42,
  sssStrength: 0.85,
  pointLightsEnabled: true,
  clothPhysicsEnabled: true,
  audioMuted: false,
  cameraMode: 'chase',
};

const INITIAL_SNAPSHOT: HudSnapshot = {
  phase: 'title',
  cash: 0,
  stars: 4.2,
  servedCount: 0,
  failedCount: 0,
  streak: 0,
  bestCash: 0,
  shiftTimeLeft: 240,
  shiftMode: 'shift',
  activeOrders: [],
  selectedOrderId: null,
  playerX: 0,
  playerZ: -8.2,
  nearbyStation: null,
  carriedItem: null,
  carriedStage: null,
  cookFeedback: null,
  ovenTempC: 205,
  fryerTimerSec: 75,
  burnerPower: 7,
  lastServedText: null,
  difficultyFilter: 'All',
  cookActive: null,
  chopActive: null,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<RestaurantGameEngine | null>(null);
  const [snap, setSnap] = useState<HudSnapshot>(INITIAL_SNAPSHOT);
  const [graphics, setGraphics] = useState<GraphicsSettings>(INITIAL_GRAPHICS);
  const [recipesOpen, setRecipesOpen] = useState(false);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const engine = new RestaurantGameEngine(el, (nextSnap) => {
      setSnap(nextSnap);
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const handleUpdateGraphics = (patch: Partial<GraphicsSettings>) => {
    setGraphics((prev) => {
      const next = { ...prev, ...patch };
      engineRef.current?.updateGraphics(patch);
      return next;
    });
  };

  const handleSetDifficulty = (d: 'All' | Difficulty) => {
    engineRef.current?.setDifficultyFilter(d);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0e1012]">
      {/* Dedicated WebGL Mount Container — isolated from React HUD re-renders */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      <GameHUD
        snap={snap}
        graphics={graphics}
        onStart={(mode) => engineRef.current?.startService(mode)}
        onTogglePause={() => engineRef.current?.togglePause()}
        onInteract={() => engineRef.current?.triggerInteract()}
        onJumpStation={(id) => engineRef.current?.jumpToStation(id)}
        onSelectOrder={(id) => engineRef.current?.selectOrder(id)}
        onOpenRecipes={() => setRecipesOpen(true)}
        onUpdateGraphics={handleUpdateGraphics}
        onSetDifficulty={handleSetDifficulty}
      />

      <RecipeBookModal
        open={recipesOpen}
        onClose={() => setRecipesOpen(false)}
        onQueueRecipe={(recipeId) => engineRef.current?.queueSpecificRecipe(recipeId)}
      />
    </div>
  );
}
