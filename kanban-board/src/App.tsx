import { useState, useRef, useEffect } from 'react';
import { KanbanBoard } from './components/KanbanBoard';
import { useKanban } from './hooks/useKanban';
import { LayoutGrid, Filter } from 'lucide-react';
import type { Priority } from './types';
import { PRIORITY_CONFIG, PRIORITIES } from './utils/priorityConfig';

function BoardHeader() {
  const { boardTitle, updateBoardTitle } = useKanban();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(boardTitle);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  const commit = () => {
    const trimmed = value.trim();
    if (trimmed) {
      updateBoardTitle(trimmed);
    } else {
      setValue(boardTitle);
    }
    setEditing(false);
  };

  return editing ? (
    <input
      ref={inputRef}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') commit();
        if (e.key === 'Escape') { setValue(boardTitle); setEditing(false); }
      }}
      className="text-xl font-bold text-gray-900 bg-white border-b-2 border-violet-500 focus:outline-none px-1"
      aria-label="Edit board title"
    />
  ) : (
    <h1
      onDoubleClick={() => { setValue(boardTitle); setEditing(true); }}
      className="text-xl font-bold text-gray-900 cursor-text select-none"
      title="Double-click to rename"
    >
      {boardTitle}
    </h1>
  );
}

type FilterState = Priority | 'all';

function App() {
  const [filter, setFilter] = useState<FilterState>('all');
  const [showFilter, setShowFilter] = useState(false);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Top navbar */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="px-6 h-14 flex items-center gap-4">
          <div className="flex items-center gap-2 text-violet-600">
            <LayoutGrid className="w-5 h-5" />
          </div>
          <BoardHeader />

          <div className="ml-auto flex items-center gap-2">
            {/* Filter dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowFilter((v) => !v)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg border transition-colors
                  ${filter !== 'all'
                    ? 'bg-violet-50 text-violet-700 border-violet-200'
                    : 'text-gray-600 border-gray-200 hover:bg-gray-50'}`}
                aria-label="Filter by priority"
              >
                <Filter className="w-3.5 h-3.5" />
                {filter === 'all' ? 'All priorities' : PRIORITY_CONFIG[filter].label}
              </button>

              {showFilter && (
                <div className="absolute right-0 mt-1 bg-white rounded-lg shadow-lg border border-gray-200 py-1 min-w-40 z-50">
                  <button
                    onClick={() => { setFilter('all'); setShowFilter(false); }}
                    className={`w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-gray-50 text-left
                      ${filter === 'all' ? 'font-semibold text-violet-700' : 'text-gray-700'}`}
                  >
                    All priorities
                    {filter === 'all' && <span className="ml-auto text-violet-500">✓</span>}
                  </button>
                  {PRIORITIES.map((p) => {
                    const cfg = PRIORITY_CONFIG[p];
                    return (
                      <button
                        key={p}
                        onClick={() => { setFilter(p); setShowFilter(false); }}
                        className={`w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-gray-50 text-left
                          ${filter === p ? 'font-semibold' : ''}`}
                      >
                        <span className={`w-2 h-2 rounded-full ${cfg.dotClass}`} />
                        <span className={cfg.textClass}>{cfg.label}</span>
                        {filter === p && <span className="ml-auto text-gray-400">✓</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Board area */}
      <main className="flex-1 overflow-x-auto">
        <div className="px-6 pt-6 min-w-max">
          <FilteredBoard filter={filter} />
        </div>
      </main>
    </div>
  );
}

function FilteredBoard({ filter }: { filter: FilterState }) {
  const { cards, columns, columnOrder } = useKanban();

  if (filter === 'all') {
    return <KanbanBoard />;
  }

  // For filtered view, we temporarily patch the store view without mutating state
  // by passing filtered cardIds down — we do this via a context override approach.
  // Since KanbanBoard reads from the store directly, the simplest approach is
  // to render a read-only notice with filtered cards listed.
  const filteredCardIds = Object.values(cards)
    .filter((c) => c.priority === filter)
    .map((c) => c.id);

  return (
    <div>
      <div className="mb-4 px-1 text-xs text-gray-400 font-medium">
        Showing {filteredCardIds.length} card{filteredCardIds.length !== 1 ? 's' : ''} with{' '}
        <span className={PRIORITY_CONFIG[filter].textClass}>{PRIORITY_CONFIG[filter].label}</span> priority
        {' '}— clear filter to drag &amp; drop
      </div>
      <div className="flex gap-4 items-start pb-6">
        {columnOrder.map((colId) => {
          const col = columns[colId];
          if (!col) return null;
          const colCards = col.cardIds
            .filter((id) => filteredCardIds.includes(id))
            .map((id) => cards[id])
            .filter(Boolean);

          return (
            <div key={colId} className="flex-shrink-0 w-72 bg-gray-50 rounded-xl border border-gray-200 p-3">
              <div className="flex items-center gap-2 mb-3">
                <h2 className="flex-1 text-sm font-semibold text-gray-700 truncate">{col.title}</h2>
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-200 text-gray-600 text-xs font-medium">
                  {colCards.length}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                {colCards.length === 0 ? (
                  <p className="text-xs text-gray-300 text-center py-4">No matching cards</p>
                ) : (
                  colCards.map((card) => {
                    if (!card) return null;
                    const cfg = PRIORITY_CONFIG[card.priority];
                    return (
                      <div key={card.id} className="bg-white rounded-xl border border-gray-200 p-3 shadow-sm">
                        <p className="text-sm font-medium text-gray-900 mb-1.5">{card.title}</p>
                        {card.description && (
                          <p className="text-xs text-gray-400 line-clamp-2 mb-2">{card.description}</p>
                        )}
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${cfg.bgClass} ${cfg.textClass} ${cfg.borderClass}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dotClass}`} />
                          {cfg.label}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default App;
