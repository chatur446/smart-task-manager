# Smart Task Manager

Full-stack task management system — React frontend, Node.js/Express backend, MongoDB database, JWT auth.

## Project Structure

```
smart-task-manager/
├── backend/     Node.js + Express + MongoDB API
└── frontend/    React (Vite) frontend
```

## 1. Prerequisites

- Node.js v18+ installed
- MongoDB running locally, OR a free MongoDB Atlas cluster (connection string)

## 2. Backend Setup

```
cd backend
npm install
cp .env.example .env
```

Open `.env` and set:
- `MONGO_URI` — your local or Atlas connection string
- `JWT_SECRET` — any long random string

Start the server:

```
npm run dev
```

Backend runs on `http://localhost:5000`.

## 3. Frontend Setup

```
cd frontend
npm install
cp .env.example .env
```

`.env` already points to `http://localhost:5000` — change `VITE_API_URL` only if your backend runs elsewhere.

Start the frontend:

```
npm run dev
```

Frontend runs on `http://localhost:5173`.

## 4. Using the App

1. Open `http://localhost:5173` → redirected to Login.
2. Register a new account (name, email, password).
3. You'll land on the Task List page.
4. Click "+ New Task" to create a task (title, description, priority, due date).
5. Use the status button on each card to move it forward: Todo → In Progress → Done.
6. Filter by status/priority, search by title, and sort by priority.
7. Tasks past their due date and not marked "Done" are highlighted in red as Overdue.

## 5. Key Design Decisions (for your submission writeup)

- **isOverdue** is a Mongoose virtual, computed on the fly from `dueDate` and `status` — never stored in the DB.
- **Status flow** is enforced server-side via an `ALLOWED_TRANSITIONS` map in `models/Task.js`. Any PATCH that tries to skip a stage (e.g. Todo → Done) is rejected with 400. Moving backward (e.g. Done → Todo) is also rejected — documented choice.
- **Priority sorting** uses a `PRIORITY_WEIGHT` map (`High: 3, Medium: 2, Low: 1`) applied in application code after fetching, rather than relying on MongoDB's default lexical string sort.
- **Indexes** are set on `status`, `priority`, and compound `(createdBy, status)` / `(createdBy, priority)` to keep filtered list queries efficient.
- **Error handling** is centralized in `middleware/errorHandler.js` — every route throws an `ApiError` or lets Mongoose errors bubble up, and one handler formats all responses consistently.
- **Async/await** is used throughout; `utils/asyncHandler.js` wraps every controller so rejected promises are forwarded to the error handler instead of needing try/catch everywhere.
- Update routes fetch the task **once**, reuse that document for the ownership check, transition validation, and the save — no redundant re-fetching.

## 6. API Reference

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | /auth/register | No | Register (name, email, password) |
| POST | /auth/login | No | Login, returns JWT |
| POST | /tasks | Yes | Create task |
| GET | /tasks?status=&priority=&search=&sortBy= | Yes | List tasks (filter/search/sort) |
| PATCH | /tasks/:id | Yes | Update task (enforces status flow) |
| DELETE | /tasks/:id | Yes | Delete task |
