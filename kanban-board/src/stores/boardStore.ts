import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { nanoid } from 'nanoid';
import type { BoardState, Card, Column, Priority } from '../types';

const DEFAULT_COLUMNS: Column[] = [
  { id: 'col-todo', title: 'To Do', cardIds: ['card-1', 'card-2'] },
  { id: 'col-inprogress', title: 'In Progress', cardIds: ['card-3'] },
  { id: 'col-done', title: 'Done', cardIds: ['card-4'] },
];

const DEFAULT_CARDS: Card[] = [
  {
    id: 'card-1',
    columnId: 'col-todo',
    title: 'Set up project structure',
    description: 'Initialize repo, configure TypeScript and linting.',
    priority: 'high',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'card-2',
    columnId: 'col-todo',
    title: 'Design database schema',
    description: '',
    priority: 'medium',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'card-3',
    columnId: 'col-inprogress',
    title: 'Implement auth flow',
    description: 'JWT-based login and refresh token rotation.',
    priority: 'urgent',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'card-4',
    columnId: 'col-done',
    title: 'Write project README',
    description: '',
    priority: 'low',
    createdAt: new Date().toISOString(),
  },
];

interface BoardStore extends BoardState {
  addColumn: (title: string) => void;
  deleteColumn: (columnId: string) => void;
  updateColumnTitle: (columnId: string, title: string) => void;
  reorderColumns: (newOrder: string[]) => void;

  addCard: (columnId: string, title: string) => void;
  updateCard: (cardId: string, updates: Partial<Pick<Card, 'title' | 'description' | 'priority' | 'dueDate' | 'labels'>>) => void;
  deleteCard: (cardId: string) => void;
  moveCard: (cardId: string, fromColumnId: string, toColumnId: string, newIndex: number) => void;
  reorderCardsInColumn: (columnId: string, newCardIds: string[]) => void;

  updateBoardTitle: (title: string) => void;
}

function buildInitialState(): Pick<BoardState, 'columns' | 'cards' | 'columnOrder'> {
  const columns: Record<string, Column> = {};
  const cards: Record<string, Card> = {};

  for (const col of DEFAULT_COLUMNS) {
    columns[col.id] = col;
  }
  for (const card of DEFAULT_CARDS) {
    cards[card.id] = card;
  }

  return {
    columns,
    cards,
    columnOrder: DEFAULT_COLUMNS.map((c) => c.id),
  };
}

export const useBoardStore = create<BoardStore>()(
  persist(
    (set) => ({
      ...buildInitialState(),
      boardTitle: 'My Kanban Board',

      addColumn: (title) =>
        set((state) => {
          const id = nanoid();
          return {
            columns: { ...state.columns, [id]: { id, title, cardIds: [] } },
            columnOrder: [...state.columnOrder, id],
          };
        }),

      deleteColumn: (columnId) =>
        set((state) => {
          const column = state.columns[columnId];
          if (!column) return state;

          const newCards = { ...state.cards };
          for (const cardId of column.cardIds) {
            delete newCards[cardId];
          }

          const newColumns = { ...state.columns };
          delete newColumns[columnId];

          return {
            columns: newColumns,
            cards: newCards,
            columnOrder: state.columnOrder.filter((id) => id !== columnId),
          };
        }),

      updateColumnTitle: (columnId, title) =>
        set((state) => ({
          columns: {
            ...state.columns,
            [columnId]: { ...state.columns[columnId], title },
          },
        })),

      reorderColumns: (newOrder) => set({ columnOrder: newOrder }),

      addCard: (columnId, title) =>
        set((state) => {
          const id = nanoid();
          const card: Card = {
            id,
            columnId,
            title,
            description: '',
            priority: 'medium',
            createdAt: new Date().toISOString(),
          };
          return {
            cards: { ...state.cards, [id]: card },
            columns: {
              ...state.columns,
              [columnId]: {
                ...state.columns[columnId],
                cardIds: [...state.columns[columnId].cardIds, id],
              },
            },
          };
        }),

      updateCard: (cardId, updates) =>
        set((state) => ({
          cards: {
            ...state.cards,
            [cardId]: { ...state.cards[cardId], ...updates },
          },
        })),

      deleteCard: (cardId) =>
        set((state) => {
          const card = state.cards[cardId];
          if (!card) return state;

          const newCards = { ...state.cards };
          delete newCards[cardId];

          return {
            cards: newCards,
            columns: {
              ...state.columns,
              [card.columnId]: {
                ...state.columns[card.columnId],
                cardIds: state.columns[card.columnId].cardIds.filter((id) => id !== cardId),
              },
            },
          };
        }),

      moveCard: (cardId, fromColumnId, toColumnId, newIndex) =>
        set((state) => {
          const fromColumn = state.columns[fromColumnId];
          const toColumn = state.columns[toColumnId];
          if (!fromColumn || !toColumn) return state;

          const fromCardIds = fromColumn.cardIds.filter((id) => id !== cardId);
          const toCardIds =
            fromColumnId === toColumnId
              ? fromCardIds
              : [...toColumn.cardIds];

          toCardIds.splice(newIndex, 0, cardId);

          const newColumns = {
            ...state.columns,
            [fromColumnId]: { ...fromColumn, cardIds: fromCardIds },
            [toColumnId]: { ...toColumn, cardIds: toCardIds },
          };

          return {
            columns: newColumns,
            cards: {
              ...state.cards,
              [cardId]: { ...state.cards[cardId], columnId: toColumnId },
            },
          };
        }),

      reorderCardsInColumn: (columnId, newCardIds) =>
        set((state) => ({
          columns: {
            ...state.columns,
            [columnId]: { ...state.columns[columnId], cardIds: newCardIds },
          },
        })),

      updateBoardTitle: (title) => set({ boardTitle: title }),
    }),
    {
      name: 'kanban-board-storage',
    }
  )
);

export type { Priority };
