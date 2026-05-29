import { useState, useRef, useEffect } from 'react';
import { useSortable, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useDroppable } from '@dnd-kit/core';
import { Plus, Trash2, GripVertical, X } from 'lucide-react';
import type { Column, Card } from '../types';
import { KanbanCard } from './KanbanCard';
import { CardCountBadge } from './CardCountBadge';
import { ConfirmDialog } from './ConfirmDialog';
import { useKanban } from '../hooks/useKanban';

interface Props {
  column: Column;
  cards: Card[];
  isDragOverlay?: boolean;
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-gray-300">
      <div className="w-12 h-12 rounded-full border-2 border-dashed border-gray-200 flex items-center justify-center mb-2">
        <Plus className="w-5 h-5" />
      </div>
      <p className="text-xs">No cards yet</p>
    </div>
  );
}

export function KanbanColumn({ column, cards, isDragOverlay = false }: Props) {
  const { addCard, deleteColumn, updateColumnTitle } = useKanban();
  const [addingCard, setAddingCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState(column.title);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const addInputRef = useRef<HTMLTextAreaElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const {
    attributes,
    listeners,
    setNodeRef: setSortableRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.id,
    data: { type: 'column', column },
    disabled: isDragOverlay,
  });

  // Make the column body a drop target for cards even when empty
  const { setNodeRef: setDropRef } = useDroppable({
    id: `droppable-${column.id}`,
    data: { type: 'column', columnId: column.id },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  useEffect(() => {
    if (addingCard) addInputRef.current?.focus();
  }, [addingCard]);

  useEffect(() => {
    if (editingTitle) {
      titleInputRef.current?.focus();
      titleInputRef.current?.select();
    }
  }, [editingTitle]);

  const submitCard = () => {
    const trimmed = newCardTitle.trim();
    if (trimmed) {
      addCard(column.id, trimmed);
      setNewCardTitle('');
      // Keep form open to allow rapid card entry
    }
  };

  const cancelAddCard = () => {
    setNewCardTitle('');
    setAddingCard(false);
  };

  const commitTitle = () => {
    const trimmed = titleValue.trim();
    if (trimmed && trimmed !== column.title) {
      updateColumnTitle(column.id, trimmed);
    } else {
      setTitleValue(column.title);
    }
    setEditingTitle(false);
  };

  if (isDragging && !isDragOverlay) {
    return (
      <div
        ref={setSortableRef}
        style={style}
        className="flex-shrink-0 w-72 h-48 rounded-xl border-2 border-dashed border-violet-300 bg-violet-50/30"
      />
    );
  }

  return (
    <>
      <div
        ref={setSortableRef}
        style={style}
        className={`flex-shrink-0 w-72 flex flex-col bg-gray-50 rounded-xl border border-gray-200
          ${isDragOverlay ? 'shadow-2xl rotate-1 scale-105 opacity-95 cursor-grabbing' : ''}
          max-h-[calc(100vh-160px)]`}
      >
        {/* Column header — drag area covers the whole header row */}
        <div
          {...(!editingTitle ? listeners : {})}
          {...attributes}
          className="flex items-center gap-2 px-3 pt-3 pb-2 flex-shrink-0 cursor-grab active:cursor-grabbing"
          aria-label={`Drag column: ${column.title}`}
        >
          <span aria-hidden="true" className="p-0.5 text-gray-300 hover:text-gray-500 rounded transition-colors">
            <GripVertical className="w-4 h-4" />
          </span>

          {editingTitle ? (
            <input
              ref={titleInputRef}
              value={titleValue}
              onChange={(e) => setTitleValue(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitTitle();
                if (e.key === 'Escape') {
                  setTitleValue(column.title);
                  setEditingTitle(false);
                }
              }}
              className="flex-1 text-sm font-semibold text-gray-800 bg-white border border-violet-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-violet-400"
              aria-label="Edit column title"
            />
          ) : (
            <h2
              onDoubleClick={() => setEditingTitle(true)}
              className="flex-1 text-sm font-semibold text-gray-700 cursor-text select-none truncate"
              title="Double-click to rename"
            >
              {column.title}
            </h2>
          )}

          <CardCountBadge count={cards.length} />

          <button
            onClick={() => setConfirmDelete(true)}
            aria-label={`Delete column: ${column.title}`}
            className="p-1 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Cards list */}
        <div
          ref={setDropRef}
          className="flex-1 overflow-y-auto px-3 pb-1 flex flex-col gap-2 min-h-16"
        >
          <SortableContext
            items={column.cardIds}
            strategy={verticalListSortingStrategy}
          >
            {cards.length === 0 && !addingCard ? (
              <EmptyState />
            ) : (
              cards.map((card) => <KanbanCard key={card.id} card={card} />)
            )}
          </SortableContext>
        </div>

        {/* Add card form / button */}
        <div className="px-3 pb-3 pt-1 flex-shrink-0">
          {addingCard ? (
            <div className="bg-white rounded-xl border border-gray-200 p-2.5 shadow-sm">
              <textarea
                ref={addInputRef}
                value={newCardTitle}
                onChange={(e) => setNewCardTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    submitCard();
                  }
                  if (e.key === 'Escape') cancelAddCard();
                }}
                placeholder="Card title..."
                rows={2}
                className="w-full text-sm resize-none bg-transparent focus:outline-none placeholder-gray-300 text-gray-800"
                aria-label="New card title"
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={submitCard}
                  className="flex-1 py-1.5 text-xs font-medium text-white bg-violet-600 rounded-lg hover:bg-violet-700 transition-colors"
                >
                  Add card
                </button>
                <button
                  onClick={cancelAddCard}
                  aria-label="Cancel adding card"
                  className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setAddingCard(true)}
              aria-label={`Add card to ${column.title}`}
              className="w-full flex items-center gap-1.5 px-2 py-1.5 text-xs font-medium text-gray-400
                hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add card
            </button>
          )}
        </div>
      </div>

      {confirmDelete && (
        <ConfirmDialog
          title={`Delete "${column.title}"?`}
          message={`This will permanently delete the column and all ${cards.length} card${cards.length !== 1 ? 's' : ''} inside it.`}
          onConfirm={() => {
            deleteColumn(column.id);
            setConfirmDelete(false);
          }}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </>
  );
}
