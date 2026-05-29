export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface Card {
  id: string;
  columnId: string;
  title: string;
  description: string;
  priority: Priority;
  createdAt: string;
  dueDate?: string;
  labels?: Label[];
}

export interface Label {
  id: string;
  text: string;
  color: string;
}

export interface Column {
  id: string;
  title: string;
  cardIds: string[];
}

export interface BoardState {
  columns: Record<string, Column>;
  cards: Record<string, Card>;
  columnOrder: string[];
  boardTitle: string;
}

export type DragType = 'card' | 'column';
