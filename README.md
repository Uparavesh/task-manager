# Mini Project Management Portal

A Full Stack Project Management Portal built using **React (Vite)** on the frontend and **Node.js (Express)** with **MongoDB (Mongoose)** on the backend. This project was developed as part of the o2h Full Stack Developer hiring assessment.

This repository implements the **Advanced Version** of the portal, which includes JWT-based Authentication, real-time Search, Status Filtering, Sorting, Pagination, Dashboard Statistics, automated unit testing, and a class-based Dark Mode toggle.

---

## Technical Stack

- **Frontend**: React.js, Tailwind CSS (Vanilla CSS structure), Axios, React Router, Lucide React (Icons).
- **Backend**: Node.js, Express.js, Mongoose (MongoDB ODM), jsonwebtoken, bcryptjs.
- **Testing**: Jest, Supertest.
- **Automation**: `concurrently` (Runs backend & frontend with a single command).

---

## Features

1. **User Auth (JWT)**: Register and Login pages. Password encryption via bcryptjs on the database model. Task creation, updates, and deletions are strictly isolated and scoped to the logged-in user.
2. **Dashboard Statistics**:
   - Total Tasks
   - Pending Tasks
   - In Progress Tasks
   - Completed Tasks
3. **Task Operations**:
   - View all tasks in a responsive grid card layout.
   - Search tasks by title or description in real-time.
   - Filter tasks by status (`Pending`, `In Progress`, `Completed`, or `All`).
   - Sort tasks by created date (Newest First, Oldest First) or alphabetically (A-Z).
   - Change task status inline (using quick button actions or dropdown options).
   - Delete tasks with confirmation dialogs.
4. **Form Validation**:
   - Required Title.
   - Minimum 20 characters validation for Description (with a real-time character count helper).
5. **Pagination**:
   - Task lists are split into pagination segments (6 tasks per page) with interactive page-controls.
6. **Dark Mode**:
   - Sleek and responsive custom-tailored dark mode theme with class-based transitions.
7. **Automated Unit Tests**:
   - 11 Jest/Supertest integration test cases verifying APIs, validations, and auth middlewares.
8. **Zero-Setup JSON Database Fallback**:
   - If a local MongoDB instance is not detected on startup, the server automatically boots up using a local JSON file database (`backend/data/db.json`). This ensures that the application runs instantly without requiring the evaluator to install or start a local MongoDB service.

---

## Folder Structure

```text
project-root/
├─ backend/                  # Express Backend Server
│  ├─ config/                # Database configuration
│  ├─ controllers/           # Auth and Task controller handlers
│  ├─ middleware/            # JWT authentication middleware
│  ├─ models/                # Mongoose Database schemas
│  ├─ routes/                # Auth and Task router mapping
│  ├─ tests/                 # Jest + Supertest integration tests
│  ├─ .env                   # Local server configuration
│  ├─ package.json           # Backend dependencies and scripts
│  └─ server.js              # Server entry point
├─ frontend/                 # React (Vite) Frontend App
│  ├─ src/
│  │  ├─ components/         # Reusable layouts (Navbar)
│  │  ├─ context/            # AuthContext (sessions, dark-mode toggle)
│  │  ├─ pages/              # Login, Register, Dashboard, AddTask pages
│  │  ├─ services/           # Axios API configuration & endpoints
│  │  ├─ App.jsx             # React router & Page setup
│  │  ├─ index.css           # Tailwind directive integrations
│  │  └─ main.jsx            # React rendering node
│  ├─ index.html             # App entry HTML template
│  ├─ package.json           # Frontend dependencies and scripts
│  ├─ tailwind.config.js     # Tailwind setup
│  └─ vite.config.js         # Vite compile configuration + API Proxy settings
├─ package.json              # Root orchestration manager
└─ README.md                 # Project documentation
```

---

## Setup Steps

### 1. Clone the Repository
```bash
git clone <repository-url>
cd o2h
```

### 2. Configure Environment Variables
Inside the `backend/` directory, create a `.env` file (or copy the provided `.env.example` file):
```bash
cp backend/.env.example backend/.env
```
Default parameters configured:
- `PORT=5000`
- `MONGO_URI=mongodb://127.0.0.1:27017/project_management`
- `JWT_SECRET=supersecretkeyforprojectmanagementportal123`
- `NODE_ENV=development`

### 3. Install Dependencies
Run the install script from the **project root**. This will install the root orchestration packages and automatically trigger installation inside both the `backend/` and `frontend/` sub-directories:
```bash
npm install
```

### 4. Run Locally
Start both the backend server (port 5000) and frontend server (port 5173 with proxy configuration) concurrently with a single command from the **project root**:
```bash
npm start
```
Open [http://localhost:5173](http://localhost:5173) in your web browser.

### 5. Run Automated Tests
Execute the Jest unit/integration test suite:
```bash
npm test
```

---

## Assumptions

- A local MongoDB instance is assumed to run on `mongodb://127.0.0.1:27017`. If using a different connection URI or MongoDB Atlas cloud cluster, please update the `MONGO_URI` variable in the `backend/.env` file.
- Node.js (`v18+`) and npm are installed on the local system.
- Integration tests bypass the requirement for a running local MongoDB instance by mocking the Mongoose models. This ensures that the test suite runs successfully on any test agent/CI machine.

---

## API Documentation

### Authentication Routes

#### `POST /api/auth/register`
Creates a new user account.
- **Request Body**:
  ```json
  {
    "username": "johndoe",
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Success Response (201 Created)**:
  ```json
  {
    "success": true,
    "data": {
      "_id": "603d...",
      "username": "johndoe",
      "email": "john@example.com",
      "token": "eyJhbGciOiJIUzI1NiIsInR5c..."
    }
  }
  ```

#### `POST /api/auth/login`
Authenticates user and returns JWT token.
- **Request Body**:
  ```json
  {
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "_id": "603d...",
      "username": "johndoe",
      "email": "john@example.com",
      "token": "eyJhbGciOiJIUzI1NiIsInR5c..."
    }
  }
  ```

---

### Task Routes (All require `Authorization: Bearer <token>` Header)

#### `GET /api/tasks`
Fetch all tasks belonging to the authenticated user.
- **Query Parameters (Optional)**:
  - `status`: Filter by status (`Pending`, `In Progress`, `Completed`, or `All`)
  - `search`: Search keyword matching title or description
  - `sort`: Sorting field (`-created_at` for newest first, `created_at` for oldest first, `title` for A-Z)
  - `page`: Page index (default: `1`)
  - `limit`: Tasks per page (default: `10`)
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "pagination": {
      "total": 1,
      "pages": 1,
      "page": 1,
      "limit": 10
    },
    "data": [
      {
        "_id": "603e...",
        "title": "Build Login Page",
        "description": "Create a responsive login page with validations.",
        "status": "Pending",
        "user": "603d...",
        "created_at": "2026-06-19T17:20:00.000Z"
      }
    ]
  }
  ```

#### `GET /api/tasks/stats`
Retrieve task totals for the user's dashboard charts/metrics.
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "total": 5,
      "pending": 2,
      "inProgress": 2,
      "completed": 1
    }
  }
  ```

#### `POST /api/tasks`
Create a new task.
- **Request Body**:
  ```json
  {
    "title": "Build Login Page",
    "description": "Create a responsive login page with validations.",
    "status": "Pending"
  }
  ```
- **Success Response (201 Created)**:
  ```json
  {
    "success": true,
    "data": {
      "_id": "603e...",
      "title": "Build Login Page",
      "description": "Create a responsive login page with validations.",
      "status": "Pending",
      "user": "603d...",
      "created_at": "2026-06-19T17:20:00.000Z"
    }
  }
  ```

#### `PUT /api/tasks/:id`
Update a task's status or details.
- **Request Body**:
  ```json
  {
    "status": "Completed"
  }
  ```
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "_id": "603e...",
      "title": "Build Login Page",
      "description": "Create a responsive login page with validations.",
      "status": "Completed",
      "user": "603d...",
      "created_at": "2026-06-19T17:20:00.000Z"
    }
  }
  ```

#### `DELETE /api/tasks/:id`
Deletes a task.
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Task deleted successfully"
  }
  ```
