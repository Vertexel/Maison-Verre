import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { RECIPES, TOTAL_RECIPES } from '../game/recipes';
import { CookMethod, Difficulty, Recipe } from '../game/types';

interface RecipeBookModalProps {
  open: boolean;
  onClose: () => void;
  onQueueRecipe: (recipeId: number) => void;
}

const DIFFICULTIES: ('All' | Difficulty)[] = ['All', 'Easy', 'Medium', 'Hard', 'Master'];
const METHODS: ('All' | CookMethod)[] = ['All', 'range', 'oven', 'fryer', 'cold'];

export function RecipeBookModal({ open, onClose, onQueueRecipe }: RecipeBookModalProps) {
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<'All' | Difficulty>('All');
  const [method, setMethod] = useState<'All' | CookMethod>('All');
  const [selected, setSelected] = useState<Recipe>(RECIPES[0]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RECIPES.filter((r) => {
      if (difficulty !== 'All' && r.difficulty !== difficulty) return false;
      if (method !== 'All' && r.cookMethod !== method) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.ingredients.some((i) => i.toLowerCase().includes(q))
      );
    });
  }, [query, difficulty, method]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
      style={{ backgroundColor: 'rgba(10, 12, 14, 0.84)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Culinary Recipe Book"
    >
      <div
        className="relative flex w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-white/12 shadow-2xl"
        style={{ backgroundColor: '#14171b', maxHeight: '86vh' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
          <div className="flex items-baseline gap-3">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#f3f1ec]">
              Chef’s Compendium
            </h2>
            <span className="text-xs text-[#b8a991] font-mono-num">
              {filtered.length} of {TOTAL_RECIPES} recipes
            </span>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-[#d8d3c8] transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Close recipe book"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search & Interactive Filter Controls */}
        <div className="flex flex-wrap items-center gap-3 border-b border-white/10 px-6 py-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9a958b]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search recipes, ingredients, or course..."
              className="w-full rounded-lg border border-white/10 bg-[#0d0f12] py-2 pl-9 pr-3 text-sm text-[#f3f1ec] placeholder-[#7f7a71] focus:border-[#d4a863] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-[#0d0f12] p-1">
            {DIFFICULTIES.map((d) => (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  difficulty === d
                    ? 'bg-[#d4a863] text-[#111315]'
                    : 'text-[#b5afa4] hover:text-white'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-[#0d0f12] p-1">
            {METHODS.map((m) => (
              <button
                key={m}
                onClick={() => setMethod(m)}
                className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                  method === m
                    ? 'bg-white/15 text-white'
                    : 'text-[#9e988e] hover:text-white'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Two-column body */}
        <div className="grid flex-1 grid-cols-1 overflow-hidden md:grid-cols-12">
          {/* Scrollable List */}
          <div className="custom-scroll overflow-y-auto border-b border-white/10 md:col-span-7 md:border-b-0 md:border-r">
            {filtered.length === 0 ? (
              <div className="flex h-48 items-center justify-center text-sm text-[#9e988e]">
                No recipes match those filters.
              </div>
            ) : (
              <div className="divide-y divide-white/6">
                {filtered.map((r) => {
                  const isActive = selected.id === r.id;
                  return (
                    <button
                      key={r.id}
                      onClick={() => setSelected(r)}
                      className={`flex w-full items-center justify-between gap-3 px-6 py-3 text-left transition-colors ${
                        isActive ? 'bg-[#d4a863]/14' : 'hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-[#f3f1ec]">
                          <span className="mr-2 font-mono-num text-xs text-[#8d867a]">
                            {String(r.id).padStart(3, '0')}
                          </span>
                          {r.name}
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-[#9b9488]">
                          <span>{r.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{r.difficulty}</span>
                          <span aria-hidden="true">·</span>
                          <span className="capitalize">{r.cookMethod}</span>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono-num text-sm font-medium text-[#d4a863]">
                        ${r.price}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recipe Detail Panel */}
          <div className="flex flex-col justify-between p-6 md:col-span-5">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#b8a991]">
                <span>No. {String(selected.id).padStart(3, '0')}</span>
                <span aria-hidden="true">·</span>
                <span>{selected.difficulty}</span>
                <span aria-hidden="true">·</span>
                <span>{selected.category}</span>
              </div>
              <h3 className="mt-2 font-display text-3xl font-semibold leading-tight text-[#f5f2ec]">
                {selected.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#b9b2a7]">{selected.note}</p>

              <div className="mt-6 grid grid-cols-3 gap-4 border-y border-white/10 py-4 text-xs">
                <div>
                  <div className="text-[#8d867a]">Station</div>
                  <div className="mt-1 font-medium capitalize text-[#f3f1ec]">
                    {selected.cookMethod}
                  </div>
                </div>
                <div>
                  <div className="text-[#8d867a]">Temp</div>
                  <div className="mt-1 font-mono-num font-medium text-[#f3f1ec]">
                    {selected.cookMethod === 'cold' ? '4°C' : `${selected.targetTempC}°C`}
                  </div>
                </div>
                <div>
                  <div className="text-[#8d867a]">Cook Time</div>
                  <div className="mt-1 font-mono-num font-medium text-[#f3f1ec]">
                    {selected.cookMethod === 'cold' ? 'Chilled' : `${selected.cookTimeSec}s`}
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <div className="text-xs text-[#8d867a]">Key Ingredients</div>
                <p className="mt-1.5 text-sm text-[#e8e3d9]">
                  {selected.ingredients.join(' · ')}
                </p>
              </div>

              <div className="mt-4">
                <div className="text-xs text-[#8d867a]">Garnish</div>
                <p className="mt-1 text-sm text-[#d4a863]">{selected.garnish}</p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
              <div>
                <div className="text-xs text-[#8d867a]">Menu Value</div>
                <div className="font-mono-num text-xl font-semibold text-[#f3f1ec]">
                  ${selected.price}
                </div>
              </div>
              <button
                onClick={() => {
                  onQueueRecipe(selected.id);
                  onClose();
                }}
                className="whitespace-nowrap shrink-0 rounded-lg bg-[#d4a863] px-5 py-2.5 text-sm font-semibold text-[#111315] transition-colors hover:bg-[#e2b974]"
              >
                Queue Order
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
