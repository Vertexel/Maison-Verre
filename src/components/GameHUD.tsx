import { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ActiveOrder,
  Difficulty,
  GraphicsSettings,
  HudSnapshot,
  STATIONS,
  STATION_ORDER,
  StationId,
} from '../game/types';

interface GameHUDProps {
  snap: HudSnapshot;
  graphics: GraphicsSettings;
  onStart: (mode: 'shift' | 'endless') => void;
  onTogglePause: () => void;
  onInteract: () => void;
  onJumpStation: (id: StationId) => void;
  onSelectOrder: (id: string) => void;
  onOpenRecipes: () => void;
  onUpdateGraphics: (patch: Partial<GraphicsSettings>) => void;
  onSetDifficulty: (d: 'All' | Difficulty) => void;
}

function getStageLabel(order: ActiveOrder): string {
  switch (order.stage) {
    case 'queued':
    case 'to_pantry':
      return 'Pantry';
    case 'to_prep':
    case 'chopping':
      return `Prep (${order.chopProgress}/${order.recipe.chopCount})`;
    case 'to_cook':
      return order.recipe.cookMethod === 'cold' ? 'Plate' : `To ${order.recipe.cookMethod}`;
    case 'cooking':
      return `Cooking`;
    case 'ready_to_pull':
      return 'Pull now';
    case 'burnt':
      return 'Overcooked';
    case 'to_plating':
      return 'Plate';
    case 'to_pass':
      return 'Ring pass';
    default:
      return 'Done';
  }
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function GameHUD({
  snap,
  graphics,
  onStart,
  onTogglePause,
  onInteract,
  onJumpStation,
  onSelectOrder,
  onOpenRecipes,
  onUpdateGraphics,
  onSetDifficulty,
}: GameHUDProps) {
  const [dockOpen, setDockOpen] = useState(true);
  const [shaderDrawer, setShaderDrawer] = useState(false);

  const selectedOrder =
    snap.activeOrders.find((o) => o.orderId === snap.selectedOrderId) ?? snap.activeOrders[0];

  // Minimal floating title screen directly over live animated 56m 3D restaurant
  if (snap.phase === 'title') {
    return (
      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-between p-8 sm:p-12">
        <div className="flex flex-col items-center text-center">
          <div className="text-xs tracking-[0.22em] text-[#d4a863]">
            56m Open Kitchen · 200 Recipes
          </div>
          <h1
            className="mt-2 font-display text-5xl font-semibold tracking-tight text-[#f7f4ee] sm:text-7xl"
            style={{ textShadow: '0 6px 28px rgba(0,0,0,0.65)' }}
          >
            Maison Verre
          </h1>
          <p
            className="mt-3 max-w-md text-sm leading-relaxed text-[#e6dfd2]"
            style={{ textShadow: '0 2px 12px rgba(0,0,0,0.7)' }}
          >
            Command the pass at a fine-dining kitchen with custom ShaderLab lighting, digital oven screens, cloth-animated staff, and live Tone.js sound.
          </p>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => onStart('shift')}
            className="whitespace-nowrap shrink-0 rounded-lg bg-[#d4a863] px-7 py-3 text-sm font-semibold text-[#111315] shadow-lg transition-colors hover:bg-[#e5ba75]"
          >
            Start Dinner Shift
          </button>
          <button
            onClick={() => onStart('endless')}
            className="whitespace-nowrap shrink-0 rounded-lg border border-white/20 px-6 py-3 text-sm font-medium text-[#f3f1ec] transition-colors hover:bg-white/10"
            style={{ backgroundColor: 'rgba(18, 21, 25, 0.85)' }}
          >
            Endless Service
          </button>
          <button
            onClick={onOpenRecipes}
            className="whitespace-nowrap shrink-0 flex items-center gap-2 rounded-lg border border-white/15 px-5 py-3 text-sm font-medium text-[#e6dfd2] transition-colors hover:bg-white/10"
            style={{ backgroundColor: 'rgba(18, 21, 25, 0.85)' }}
          >
            <BookOpen className="h-4 w-4 text-[#d4a863]" />
            Browse 200 Recipes
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Top Bar: Minimal Brand & Compact Live Shift Stats */}
      <div className="pointer-events-none fixed left-4 right-4 top-4 z-20 flex items-start justify-between gap-4">
        <div
          className="pointer-events-auto flex items-center gap-5 rounded-xl border border-white/12 px-4 py-2.5"
          style={{ backgroundColor: 'rgba(14, 17, 20, 0.88)' }}
        >
          <span className="font-display text-xl font-semibold tracking-tight text-[#f5f2ec] whitespace-nowrap">
            Maison Verre
          </span>
          <div className="hidden sm:flex items-center gap-3 text-xs text-[#cfc8bc]">
            <span className="font-mono-num text-[#d4a863]">${snap.cash}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">{snap.stars.toFixed(1)}★</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">{snap.servedCount} served</span>
            {snap.shiftMode === 'shift' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num text-[#f3f1ec]">{formatClock(snap.shiftTimeLeft)}</span>
              </>
            )}
          </div>
        </div>

        {/* Active Order Ticket Strip */}
        <div className="pointer-events-auto flex max-w-[54vw] items-center gap-2 overflow-x-auto pb-1">
          {snap.activeOrders.map((order) => {
            const isSel = order.orderId === (selectedOrder?.orderId ?? '');
            const pct = Math.max(0, Math.min(100, (order.patienceLeft / order.patienceMax) * 100));
            const isUrgent = pct < 30;
            return (
              <button
                key={order.orderId}
                onClick={() => onSelectOrder(order.orderId)}
                className={`flex min-w-[168px] flex-col rounded-lg border px-3 py-2 text-left transition-colors ${
                  isSel
                    ? 'border-[#d4a863]/80 bg-[#1a1e23]/95'
                    : 'border-white/12 bg-[#121519]/90 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#b4ab9c]">
                  <span className="font-mono-num">T{order.tableNumber}</span>
                  <span className={order.stage === 'ready_to_pull' ? 'text-[#5de39c] font-semibold' : order.stage === 'burnt' ? 'text-[#ff7866] font-semibold' : ''}>
                    {getStageLabel(order)}
                  </span>
                </div>
                <div className="mt-0.5 truncate text-xs font-medium text-[#f5f2ec]">
                  {order.recipe.name}
                </div>
                <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full transition-all"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: isUrgent ? '#e25c4a' : order.stage === 'ready_to_pull' ? '#4ad48c' : '#d4a863',
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Utility Icons */}
        <div
          className="pointer-events-auto flex items-center gap-1 rounded-xl border border-white/12 p-1.5"
          style={{ backgroundColor: 'rgba(14, 17, 20, 0.88)' }}
        >
          <button
            onClick={() => onUpdateGraphics({ audioMuted: !graphics.audioMuted })}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#d8d3c8] hover:bg-white/10"
            aria-label={graphics.audioMuted ? 'Unmute audio' : 'Mute audio'}
          >
            {graphics.audioMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            onClick={onOpenRecipes}
            className="flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#e6dfd2] hover:bg-white/10 whitespace-nowrap"
            aria-label="Open 200 recipes"
          >
            <BookOpen className="h-4 w-4 text-[#d4a863]" />
            <span className="hidden md:inline">Recipes</span>
          </button>
          <button
            onClick={onTogglePause}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#d8d3c8] hover:bg-white/10"
            aria-label={snap.phase === 'paused' ? 'Resume game' : 'Pause game'}
          >
            {snap.phase === 'paused' ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Transient center feedback toast */}
      {snap.cookFeedback && (
        <div className="pointer-events-none fixed left-1/2 top-24 z-20 -translate-x-1/2">
          <div
            className={`rounded-lg border px-4 py-1.5 text-xs font-semibold shadow-lg ${
              snap.cookFeedback.tone === 'red'
                ? 'border-[#e25c4a]/60 bg-[#2b1412]/95 text-[#ffb4aa]'
                : snap.cookFeedback.tone === 'green'
                ? 'border-[#4ad48c]/60 bg-[#12261c]/95 text-[#9ff3c6]'
                : 'border-[#d4a863]/60 bg-[#211c12]/95 text-[#f4d8a2]'
            }`}
          >
            {snap.cookFeedback.label}
          </div>
        </div>
      )}

      {/* Active Cooking / Chopping Precision Bar (floating cleanly above bottom dock) */}
      {(snap.cookActive || snap.chopActive) && (
        <div className="pointer-events-none fixed bottom-28 left-1/2 z-20 w-[min(420px,90vw)] -translate-x-1/2">
          <div
            className="rounded-xl border border-white/15 px-4 py-3 shadow-xl"
            style={{ backgroundColor: 'rgba(14, 17, 20, 0.92)' }}
          >
            {snap.cookActive ? (
              <>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#f5f2ec] truncate">
                    {snap.cookActive.recipeName}
                  </span>
                  <span className="font-mono-num text-[#d4a863]">
                    {snap.cookActive.tempC}°C · {snap.cookActive.remainingSec.toFixed(1)}s
                  </span>
                </div>
                <div className="relative mt-2 h-3 w-full overflow-hidden rounded-full bg-white/10">
                  {/* Golden target zone */}
                  <div
                    className="absolute top-0 bottom-0 bg-[#4ad48c]/35"
                    style={{
                      left: `${(snap.cookActive.goldenStart / 1.35) * 100}%`,
                      width: `${((snap.cookActive.goldenEnd - snap.cookActive.goldenStart) / 1.35) * 100}%`,
                    }}
                  />
                  {/* Current heat progress */}
                  <div
                    className="h-full transition-all duration-75"
                    style={{
                      width: `${Math.min(100, (snap.cookActive.progress / 1.35) * 100)}%`,
                      backgroundColor: snap.cookActive.isOvercooked
                        ? '#e25c4a'
                        : snap.cookActive.progress >= snap.cookActive.goldenStart
                        ? '#4ad48c'
                        : '#d4a863',
                    }}
                  />
                </div>
                <div className="mt-1 flex justify-between text-[11px] text-[#a69e90]">
                  <span className="capitalize">{snap.cookActive.station} active</span>
                  <span>
                    {snap.cookActive.isOvercooked
                      ? 'Overcooked! Press Space to pull'
                      : snap.cookActive.progress >= snap.cookActive.goldenStart
                      ? 'Golden window! Press Space to pull'
                      : 'Wait for green zone'}
                  </span>
                </div>
              </>
            ) : snap.chopActive ? (
              <>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#f5f2ec] truncate">
                    Chopping {snap.chopActive.recipeName}
                  </span>
                  <span className="font-mono-num text-[#d4a863]">
                    {snap.chopActive.done} / {snap.chopActive.total}
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-[#d4a863] transition-all"
                    style={{
                      width: `${(snap.chopActive.done / snap.chopActive.total) * 100}%`,
                    }}
                  />
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-20 flex w-[min(920px,95vw)] -translate-x-1/2 flex-col items-center">
        {/* Optional Shader & Render Settings Drawer */}
        {shaderDrawer && dockOpen && (
          <div
            className="pointer-events-auto mb-2 grid w-full grid-cols-2 gap-x-6 gap-y-3 rounded-xl border border-white/14 p-4 text-xs sm:grid-cols-4"
            style={{ backgroundColor: 'rgba(14, 17, 20, 0.94)' }}
          >
            <label className="flex flex-col gap-1 text-[#d4cec3]">
              <span className="flex justify-between">
                <span>TEV Lighting</span>
                <button
                  onClick={() => onUpdateGraphics({ tevEnabled: !graphics.tevEnabled })}
                  className={graphics.tevEnabled ? 'text-[#d4a863] font-semibold' : 'text-[#888]'}
                >
                  {graphics.tevEnabled ? 'On' : 'Off'}
                </button>
              </span>
              <input
                type="range"
                min={0.9}
                max={1.45}
                step={0.05}
                value={graphics.tevContrast}
                onChange={(e) => onUpdateGraphics({ tevContrast: Number(e.target.value) })}
                className="accent-[#d4a863]"
              />
            </label>

            <label className="flex flex-col gap-1 text-[#d4cec3]">
              <span className="flex justify-between">
                <span>CACAO AO</span>
                <span className="font-mono-num">{Math.round(graphics.cacaoStrength * 100)}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={graphics.cacaoStrength}
                onChange={(e) =>
                  onUpdateGraphics({
                    cacaoEnabled: Number(e.target.value) > 0,
                    cacaoStrength: Number(e.target.value),
                  })
                }
                className="accent-[#d4a863]"
              />
            </label>

            <label className="flex flex-col gap-1 text-[#d4cec3]">
              <span className="flex justify-between">
                <span>Minnaert Dark</span>
                <span className="font-mono-num">{Math.round(graphics.minnaertStrength * 100)}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={graphics.minnaertStrength}
                onChange={(e) => onUpdateGraphics({ minnaertStrength: Number(e.target.value) })}
                className="accent-[#d4a863]"
              />
            </label>

            <label className="flex flex-col gap-1 text-[#d4cec3]">
              <span className="flex justify-between">
                <span>Skin SSS</span>
                <span className="font-mono-num">{Math.round(graphics.sssStrength * 100)}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={1.4}
                step={0.05}
                value={graphics.sssStrength}
                onChange={(e) => onUpdateGraphics({ sssStrength: Number(e.target.value) })}
                className="accent-[#d4a863]"
              />
            </label>

            <div className="col-span-2 flex flex-wrap items-center gap-2 border-t border-white/10 pt-2.5 sm:col-span-4">
              <button
                onClick={() => onUpdateGraphics({ pointLightsEnabled: !graphics.pointLightsEnabled })}
                className={`rounded-md px-2.5 py-1 text-xs ${
                  graphics.pointLightsEnabled ? 'bg-[#d4a863] text-[#111315] font-medium' : 'bg-white/10 text-[#bdb7ac]'
                }`}
              >
                Point Lights: {graphics.pointLightsEnabled ? 'On' : 'Off'}
              </button>
              <button
                onClick={() => onUpdateGraphics({ clothPhysicsEnabled: !graphics.clothPhysicsEnabled })}
                className={`rounded-md px-2.5 py-1 text-xs ${
                  graphics.clothPhysicsEnabled ? 'bg-[#d4a863] text-[#111315] font-medium' : 'bg-white/10 text-[#bdb7ac]'
                }`}
              >
                Cloth Physics: {graphics.clothPhysicsEnabled ? 'On' : 'Off'}
              </button>
              <span className="ml-auto hidden sm:inline text-[11px] text-[#9c9589]">
                Difficulty Pool:
              </span>
              {(['All', 'Easy', 'Medium', 'Hard', 'Master'] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => onSetDifficulty(d)}
                  className={`rounded-md px-2 py-1 text-[11px] ${
                    snap.difficultyFilter === d
                      ? 'bg-white/20 text-white font-medium'
                      : 'text-[#9c9589] hover:text-white'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Dock Toggle Handle */}
        <button
          onClick={() => setDockOpen((v) => !v)}
          className="pointer-events-auto mb-1 flex items-center gap-1 rounded-t-lg border border-b-0 border-white/12 px-3 py-0.5 text-[11px] text-[#bdb7ac] hover:text-white"
          style={{ backgroundColor: 'rgba(14, 17, 20, 0.85)' }}
        >
          {dockOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />}
          <span>{dockOpen ? 'Hide Dock' : 'Show Dock'}</span>
        </button>

        {/* Main Bottom Dock */}
        {dockOpen && (
          <div
            className="pointer-events-auto flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border border-white/12 px-3 py-2 shadow-2xl"
            style={{ backgroundColor: 'rgba(14, 17, 20, 0.92)' }}
          >
            {/* Primary Contextual Action Button */}
            <button
              onClick={onInteract}
              className="whitespace-nowrap shrink-0 rounded-lg bg-[#d4a863] px-4 py-2 text-xs font-semibold text-[#111315] transition-colors hover:bg-[#e5ba75]"
            >
              {snap.nearbyStation
                ? `${STATIONS[snap.nearbyStation].shortLabel} (Space)`
                : 'Next Station (Space)'}
            </button>

            {/* Quick-Jump Station Bar */}
            <div className="flex items-center gap-1 overflow-x-auto">
              {STATION_ORDER.map((id) => (
                <button
                  key={id}
                  onClick={() => onJumpStation(id)}
                  className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1.5 text-xs transition-colors ${
                    snap.nearbyStation === id
                      ? 'bg-white/18 text-white font-medium'
                      : 'text-[#b5afa4] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {STATIONS[id].shortLabel}
                </button>
              ))}
            </div>

            {/* Camera & Shader Lab Switcher */}
            <div className="flex items-center gap-1.5">
              <div className="hidden md:flex items-center gap-0.5 rounded-lg bg-white/6 p-0.5">
                {(['chase', 'overview', 'station', 'dining'] as const).map((cam) => (
                  <button
                    key={cam}
                    onClick={() => onUpdateGraphics({ cameraMode: cam })}
                    className={`rounded-md px-2 py-1 text-[11px] capitalize transition-colors ${
                      graphics.cameraMode === cam
                        ? 'bg-white/18 text-white'
                        : 'text-[#9e988e] hover:text-white'
                    }`}
                  >
                    {cam}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setShaderDrawer((v) => !v)}
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs whitespace-nowrap transition-colors ${
                  shaderDrawer
                    ? 'border-[#d4a863]/70 bg-[#d4a863]/18 text-[#f4d8a2]'
                    : 'border-white/12 text-[#cfc8bc] hover:bg-white/10'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Shaders</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Pause Overlay */}
      {snap.phase === 'paused' && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(10, 12, 14, 0.72)' }}
        >
          <div
            className="flex w-full max-w-sm flex-col items-center rounded-xl border border-white/14 p-8 text-center shadow-2xl"
            style={{ backgroundColor: '#14171b' }}
          >
            <h2 className="font-display text-3xl font-semibold text-[#f5f2ec]">Service Paused</h2>
            <p className="mt-2 text-xs text-[#a69e90]">
              Move with WASD · Click any station · Drag to orbit · Q/E rotate
            </p>
            <div className="mt-6 flex w-full flex-col gap-2.5">
              <button
                onClick={onTogglePause}
                className="w-full rounded-lg bg-[#d4a863] py-2.5 text-sm font-semibold text-[#111315] hover:bg-[#e5ba75]"
              >
                Resume Shift
              </button>
              <button
                onClick={() => onStart(snap.shiftMode)}
                className="w-full rounded-lg border border-white/14 py-2.5 text-sm text-[#e6dfd2] hover:bg-white/10"
              >
                Restart Shift
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shift Complete Summary */}
      {snap.phase === 'shift_end' && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(10, 12, 14, 0.8)' }}
        >
          <div
            className="flex w-full max-w-md flex-col items-center rounded-xl border border-white/14 p-8 text-center shadow-2xl"
            style={{ backgroundColor: '#14171b' }}
          >
            <div className="text-xs tracking-[0.2em] text-[#d4a863]">Service Complete</div>
            <h2 className="mt-2 font-display text-4xl font-semibold text-[#f5f2ec]">
              Evening Summary
            </h2>
            <div className="mt-6 grid w-full grid-cols-3 gap-4 border-y border-white/10 py-4">
              <div>
                <div className="text-xs text-[#8f887c]">Revenue</div>
                <div className="mt-1 font-mono-num text-xl font-semibold text-[#d4a863]">
                  ${snap.cash}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#8f887c]">Served</div>
                <div className="mt-1 font-mono-num text-xl font-semibold text-[#f5f2ec]">
                  {snap.servedCount}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#8f887c]">Rating</div>
                <div className="mt-1 font-mono-num text-xl font-semibold text-[#f5f2ec]">
                  {snap.stars.toFixed(1)}★
                </div>
              </div>
            </div>
            <div className="mt-3 text-xs text-[#9b9488] font-mono-num">
              Personal Best: ${snap.bestCash}
            </div>
            <div className="mt-6 flex w-full gap-3">
              <button
                onClick={() => onStart('shift')}
                className="flex-1 rounded-lg bg-[#d4a863] py-2.5 text-sm font-semibold text-[#111315] hover:bg-[#e5ba75]"
              >
                New Shift
              </button>
              <button
                onClick={() => onStart('endless')}
                className="flex-1 rounded-lg border border-white/14 py-2.5 text-sm text-[#e6dfd2] hover:bg-white/10"
              >
                Endless Service
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
