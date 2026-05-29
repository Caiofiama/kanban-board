## 🗂 Kanban Board

App de gerenciamento de tarefas estilo Trello/Linear com drag-and-drop, 
prioridades e persistência local.

## 🔗 Live Demo
https://kanban-board-xi-pearl-65.vercel.app

## ✨ Features
- Colunas customizáveis (adicionar, editar, deletar, reordenar)
- Cards com título, descrição e prioridade (Low, Medium, High, Urgent)
- Drag-and-drop de cards entre colunas e dentro da mesma coluna
- Drag-and-drop de colunas para reordenar o board
- Contador de cards por coluna
- Estado persistido no localStorage (sobrevive ao refresh)
- Empty state visual por coluna
- Layout totalmente responsivo

## 🛠 Tech Stack
- React 18 + TypeScript (strict)
- TailwindCSS
- @dnd-kit/core + @dnd-kit/sortable
- Zustand + persist middleware
- Lucide React
- nanoid

## 🚀 Como rodar localmente
1. Clone o repositório
2. npm install
3. npm run dev → http://localhost:5173

## 🏗 Decisões arquiteturais

**@dnd-kit sobre react-beautiful-dnd** — react-beautiful-dnd está deprecated e 
não tem suporte oficial para React 18. @dnd-kit é acessível, suporta touch e 
é ativamente mantido.

**Estado normalizado** — columns e cards são armazenados separadamente. 
Cada coluna guarda um array de cardIds. Isso evita dados aninhados e torna 
as operações de mover card (remover de uma coluna, inserir em outra) 
simples e previsíveis.

**Zustand persist** — o middleware persist serializa o estado do board no 
localStorage automaticamente a cada mudança. O board sobrevive a refreshes 
sem nenhuma lógica extra.

**useKanban hook** — todas as mutações do board (addColumn, deleteColumn, 
addCard, moveCard, reorderCards) vivem nesse hook. Componentes não chamam 
a store diretamente — apenas consomem o hook.

**Drag isolado no KanbanBoard** — a lógica de DndContext e handlers de 
onDragEnd fica no KanbanBoard. Column e Card são puramente presentacionais.
