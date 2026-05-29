import { PRIORITY_CONFIG, PRIORITIES } from '../utils/priorityConfig';
import type { Priority } from '../types';

interface Props {
  priority: Priority;
  onClick?: () => void;
  interactive?: boolean;
}

export function PriorityBadge({ priority, onClick, interactive = false }: Props) {
  const config = PRIORITY_CONFIG[priority];

  return (
    <span
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={onClick}
      onKeyDown={interactive ? (e) => e.key === 'Enter' && onClick?.() : undefined}
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border
        ${config.bgClass} ${config.textClass} ${config.borderClass}
        ${interactive ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dotClass}`} />
      {config.label}
    </span>
  );
}

interface PriorityPickerProps {
  current: Priority;
  onChange: (priority: Priority) => void;
  onClose: () => void;
}

export function PriorityPicker({ current, onChange, onClose }: PriorityPickerProps) {
  return (
    <div
      className="absolute z-50 top-full left-0 mt-1 bg-white rounded-lg shadow-lg border border-gray-200 py-1 min-w-32"
      onMouseDown={(e) => e.stopPropagation()}
    >
      {PRIORITIES.map((p) => {
        const config = PRIORITY_CONFIG[p];
        return (
          <button
            key={p}
            onClick={() => { onChange(p); onClose(); }}
            className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-gray-50 transition-colors
              ${p === current ? 'font-semibold' : ''}`}
          >
            <span className={`w-2 h-2 rounded-full ${config.dotClass}`} />
            <span className={config.textClass}>{config.label}</span>
            {p === current && <span className="ml-auto text-gray-400">✓</span>}
          </button>
        );
      })}
    </div>
  );
}
