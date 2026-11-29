# TaskFlow — To-Do List & Task Management Dashboard

TaskFlow is a clean, responsive full-stack To-Do List MVP built with **React**, **TypeScript**, **Tailwind CSS**, and **Node.js / Express.js**. All tasks are persisted on the backend using a local `tasks.json` file with zero external database setup required.

## Features

- **Create Tasks**: Add tasks with a title, optional description, due date, and priority (`High`, `Medium`, or `Low`).
- **Read & Track**: View all saved tasks with clear status indicators, overdue highlights, and summary counts (`Total`, `Pending`, `Completed`).
- **Update & Complete**: Edit any task's details or mark tasks as completed or pending.
- **Delete with Confirmation**: Prevent accidental deletions using a confirmation modal.
- **Search, Filter & Sort**: Search tasks by title, filter by `All` / `Pending` / `Completed` or priority level, and sort by due date, priority, or creation date.
- **Immediate Feedback**: Clear loading, empty, success, and error states after every action.
- **Responsive Layout**: Desktop sidebar workspace with a mobile-friendly navigation drawer.

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend**: Node.js, Express.js
- **Storage**: Local JSON file (`tasks.json`) with atomic writes and a sequential write queue

## Project Structure

```text
├── api/
│   └── index.ts              # Serverless entry point for /api/* routes
├── server/
│   ├── app.ts                # Express app, REST endpoints, and error handlers
│   ├── storage.ts            # Local JSON file persistence layer (tasks.json)
│   ├── types.ts              # Backend TypeScript interfaces
│   └── validation.ts         # Server-side input validation
├── src/
│   ├── components/           # Modular UI components (Sidebar, Header, TaskList, Modals, etc.)
│   ├── services/taskApi.ts   # Typed frontend API client
│   ├── types/task.ts         # Frontend TypeScript interfaces
│   ├── App.tsx               # Main application container
│   └── index.css             # Tailwind CSS configuration
├── server.ts                 # Node.js Express server entry point (Vite dev + prod static files)
├── vercel.json               # Vercel build and rewrite configuration
└── package.json
```

## Getting Started Locally

### Prerequisites

- **Node.js** `v20+` (recommended `v22+`)
- **npm** `v9+`

### Installation & Running

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server** (runs Express backend + Vite frontend together on port `3000`):
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

   Tasks are automatically saved to `tasks.json` in the project root and remain available after refreshing the browser or restarting the server.

3. **Run TypeScript check & production build**:
   ```bash
   npm run lint
   npm run build
   ```

4. **Start production server locally**:
   ```bash
   NODE_ENV=production npm start
   ```

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/tasks` | Retrieve all saved tasks and task counts (`total`, `pending`, `completed`) |
| `POST` | `/api/tasks` | Validate and create a new task in `tasks.json` |
| `PUT` | `/api/tasks/:id` | Validate and update an existing task's details or status |
| `DELETE` | `/api/tasks/:id` | Delete a task by ID from `tasks.json` |
| `GET` | `/api/health` | Returns server health and storage mode |
