import { useBoardStore } from '../stores/boardStore';
import type { Card, Priority } from '../types';

export function useKanban() {
  const store = useBoardStore();

  return {
    boardTitle: store.boardTitle,
    columns: store.columns,
    cards: store.cards,
    columnOrder: store.columnOrder,

    updateBoardTitle: store.updateBoardTitle,

    addColumn: store.addColumn,
    deleteColumn: store.deleteColumn,
    updateColumnTitle: store.updateColumnTitle,
    reorderColumns: store.reorderColumns,

    addCard: store.addCard,
    updateCard: (cardId: string, updates: Partial<Pick<Card, 'title' | 'description' | 'priority' | 'dueDate' | 'labels'>>) =>
      store.updateCard(cardId, updates),
    deleteCard: store.deleteCard,
    moveCard: store.moveCard,
    reorderCardsInColumn: store.reorderCardsInColumn,

    setCardPriority: (cardId: string, priority: Priority) =>
      store.updateCard(cardId, { priority }),
  };
}
