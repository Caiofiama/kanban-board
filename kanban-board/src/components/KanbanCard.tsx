import { useState, useRef, useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Trash2, GripVertical, Calendar, AlertCircle } from 'lucide-react';
import type { Card } from '../types';
import { PriorityBadge, PriorityPicker } from './PriorityBadge';
import { useKanban } from '../hooks/useKanban';
import type { Priority } from '../types';

interface Props {
  card: Card;
  isDragOverlay?: boolean;
}

function isOverdue(dueDate: string | undefined): boolean {
  if (!dueDate) return false;
  return new Date(dueDate) < new Date(new Date().toDateString());
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function KanbanCard({ card, isDragOverlay = false }: Props) {
  const { updateCard, deleteCard, setCardPriority } = useKanban();
  const [showPriorityPicker, setShowPriorityPicker] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [editingDesc, setEditingDesc] = useState(false);
  const [titleValue, setTitleValue] = useState(card.title);
  const [descValue, setDescValue] = useState(card.description);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const descRef = useRef<HTMLTextAreaElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const overdue = isOverdue(card.dueDate);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: { type: 'card', card },
    disabled: isDragOverlay,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  useEffect(() => {
    if (editingTitle) {
      titleRef.current?.focus();
      titleRef.current?.select();
    }
  }, [editingTitle]);

  useEffect(() => {
    if (editingDesc) {
      descRef.current?.focus();
    }
  }, [editingDesc]);

  // Close priority picker when clicking outside
  useEffect(() => {
    if (!showPriorityPicker) return;
    const handler = (e: MouseEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        setShowPriorityPicker(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showPriorityPicker]);

  const commitTitle = () => {
    const trimmed = titleValue.trim();
    if (trimmed && trimmed !== card.title) {
      updateCard(card.id, { title: trimmed });
    } else {
      setTitleValue(card.title);
    }
    setEditingTitle(false);
  };

  const commitDesc = () => {
    if (descValue !== card.description) {
      updateCard(card.id, { description: descValue });
    }
    setEditingDesc(false);
  };

  if (isDragging && !isDragOverlay) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="h-24 rounded-xl border-2 border-dashed border-violet-300 bg-violet-50/50"
      />
    );
  }

  return (
    <div
      ref={(el) => {
        setNodeRef(el);
        (cardRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
      }}
      style={style}
      {...(!editingTitle && !editingDesc ? listeners : {})}
      {...attributes}
      className={`group relative bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md
        transition-shadow p-3 cursor-grab active:cursor-grabbing
        ${isDragOverlay ? 'shadow-xl rotate-2 scale-105 opacity-95 cursor-grabbing' : ''}
        ${overdue ? 'border-l-4 border-l-red-400' : ''}`}
    >
      {/* Visual drag handle — pointer events flow from card container */}
      <span
        aria-hidden="true"
        className="absolute top-2 left-2 p-0.5 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <GripVertical className="w-3.5 h-3.5" />
      </span>

      {/* Delete button */}
      <button
        onClick={() => deleteCard(card.id)}
        aria-label={`Delete card: ${card.title}`}
        className="absolute top-2 right-2 p-0.5 text-gray-300 opacity-0 group-hover:opacity-100
          hover:text-red-500 transition-all rounded"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>

      <div className="pl-5 pr-5">
        {/* Title */}
        {editingTitle ? (
          <textarea
            ref={titleRef}
            value={titleValue}
            onChange={(e) => setTitleValue(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                commitTitle();
              }
              if (e.key === 'Escape') {
                setTitleValue(card.title);
                setEditingTitle(false);
              }
            }}
            rows={2}
            className="w-full text-sm font-medium text-gray-900 resize-none bg-gray-50 border border-violet-300 rounded-lg p-1.5 focus:outline-none focus:ring-2 focus:ring-violet-400"
            aria-label="Edit card title"
          />
        ) : (
          <p
            onDoubleClick={() => setEditingTitle(true)}
            className="text-sm font-medium text-gray-900 leading-snug cursor-text select-none"
            title="Double-click to edit"
          >
            {card.title}
          </p>
        )}

        {/* Description */}
        {editingDesc ? (
          <textarea
            ref={descRef}
            value={descValue}
            onChange={(e) => setDescValue(e.target.value)}
            onBlur={commitDesc}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setDescValue(card.description);
                setEditingDesc(false);
              }
            }}
            rows={3}
            placeholder="Add a description..."
            className="mt-1.5 w-full text-xs text-gray-500 resize-none bg-gray-50 border border-violet-300 rounded-lg p-1.5 focus:outline-none focus:ring-2 focus:ring-violet-400"
            aria-label="Edit card description"
          />
        ) : card.description ? (
          <p
            onDoubleClick={() => setEditingDesc(true)}
            className="mt-1.5 text-xs text-gray-400 leading-relaxed cursor-text select-none line-clamp-2"
            title="Double-click to edit"
          >
            {card.description}
          </p>
        ) : (
          <button
            onClick={() => setEditingDesc(true)}
            className="mt-1.5 text-xs text-gray-300 hover:text-gray-400 transition-colors"
          >
            + Add description
          </button>
        )}

        {/* Footer row */}
        <div className="mt-2.5 flex items-center gap-2 flex-wrap">
          <div className="relative">
            <PriorityBadge
              priority={card.priority}
              interactive
              onClick={() => setShowPriorityPicker((v) => !v)}
            />
            {showPriorityPicker && (
              <PriorityPicker
                current={card.priority}
                onChange={(p: Priority) => setCardPriority(card.id, p)}
                onClose={() => setShowPriorityPicker(false)}
              />
            )}
          </div>

          {card.dueDate && (
            <span
              className={`inline-flex items-center gap-1 text-xs ${overdue ? 'text-red-500 font-medium' : 'text-gray-400'}`}
            >
              {overdue ? (
                <AlertCircle className="w-3 h-3" />
              ) : (
                <Calendar className="w-3 h-3" />
              )}
              {formatDate(card.dueDate)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
