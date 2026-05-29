import { useState, useCallback } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  horizontalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { createPortal } from 'react-dom';
import type { Card, Column } from '../types';
import { KanbanColumn } from './KanbanColumn';
import { KanbanCard } from './KanbanCard';
import { AddColumnButton } from './AddColumnButton';
import { useKanban } from '../hooks/useKanban';

type ActiveItem =
  | { type: 'card'; card: Card }
  | { type: 'column'; column: Column };

export function KanbanBoard() {
  const { columns, cards, columnOrder, addColumn, reorderColumns, moveCard, reorderCardsInColumn } = useKanban();
  const [activeItem, setActiveItem] = useState<ActiveItem | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Find which column contains a given id (card id or column id)
  const findContainer = useCallback(
    (id: string): string | null => {
      // It's a column id itself
      if (id in columns) return id;

      // It's a droppable column wrapper
      if (id.startsWith('droppable-')) {
        const colId = id.replace('droppable-', '');
        if (colId in columns) return colId;
      }

      // Search by card id
      for (const colId of columnOrder) {
        if (columns[colId].cardIds.includes(id)) return colId;
      }
      return null;
    },
    [columns, columnOrder]
  );

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current;
    if (data?.type === 'card') {
      setActiveItem({ type: 'card', card: data.card as Card });
    } else if (data?.type === 'column') {
      setActiveItem({ type: 'column', column: data.column as Column });
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Only handle card drags here
    if (active.data.current?.type !== 'card') return;

    const activeContainer = findContainer(activeId);
    const overContainer = findContainer(overId);

    if (!activeContainer || !overContainer || activeContainer === overContainer) return;

    // Move card from its current column to the target column
    const targetColumn = columns[overContainer];
    if (!targetColumn) return;

    // Find insertion index
    let newIndex: number;
    if (over.data.current?.type === 'card') {
      // Inserting before/after a specific card
      newIndex = targetColumn.cardIds.indexOf(overId);
      if (newIndex < 0) newIndex = targetColumn.cardIds.length;
    } else {
      // Dropped on the column itself — append at end
      newIndex = targetColumn.cardIds.length;
    }

    moveCard(activeId, activeContainer, overContainer, newIndex);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveItem(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;
    const activeData = active.data.current;
    const overData = over.data.current;

    // Column reorder
    if (activeData?.type === 'column' && overData?.type === 'column') {
      const oldIndex = columnOrder.indexOf(activeId);
      const newIndex = columnOrder.indexOf(overId);
      if (oldIndex !== newIndex) {
        reorderColumns(arrayMove(columnOrder, oldIndex, newIndex));
      }
      return;
    }

    // Card drop — find current containers from live state
    if (activeData?.type === 'card') {
      const activeContainer = findContainer(activeId);
      const overContainer = findContainer(overId);

      if (!activeContainer || !overContainer) return;

      const activeColumn = columns[activeContainer];

      if (activeContainer === overContainer) {
        // Same column: reorder
        const oldIndex = activeColumn.cardIds.indexOf(activeId);
        const newIndex = activeColumn.cardIds.indexOf(overId);
        if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
          reorderCardsInColumn(activeContainer, arrayMove(activeColumn.cardIds, oldIndex, newIndex));
        }
      }
      // Cross-column move was already handled in onDragOver
    }
  };

  const orderedColumns = columnOrder
    .map((id) => columns[id])
    .filter(Boolean) as Column[];

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={columnOrder} strategy={horizontalListSortingStrategy}>
        <div className="flex gap-4 items-start pb-6">
          {orderedColumns.map((column) => {
            const columnCards = column.cardIds
              .map((id) => cards[id])
              .filter(Boolean) as Card[];

            return (
              <KanbanColumn
                key={column.id}
                column={column}
                cards={columnCards}
              />
            );
          })}
          <AddColumnButton onAdd={addColumn} />
        </div>
      </SortableContext>

      {createPortal(
        <DragOverlay dropAnimation={{ duration: 200, easing: 'ease' }}>
          {activeItem?.type === 'card' && (
            <KanbanCard card={activeItem.card} isDragOverlay />
          )}
          {activeItem?.type === 'column' && (
            <KanbanColumn
              column={activeItem.column}
              cards={activeItem.column.cardIds
                .map((id) => cards[id])
                .filter(Boolean) as Card[]}
              isDragOverlay
            />
          )}
        </DragOverlay>,
        document.body
      )}
    </DndContext>
  );
}
