# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
# 💬 ChatSphere – Real-Time Chat Application

**Connect Beyond Limits**

ChatSphere is a modern messaging application built using React.js and Node.js. It provides a clean, premium interface for users to communicate through private and group chat rooms.

## 🚀 Project Overview

ChatSphere is a full-stack web development capstone project designed to demonstrate frontend development, backend API development, authentication, authorization, and real-time communication concepts.

## ✨ Features

- User Registration and Login
- Password Hashing using bcrypt
- JWT Access and Refresh Token Authentication
- Protected API Routes
- Role-Based Access Control (User and Admin)
- Private and Group Room Creation
- Join and Leave Group Rooms
- Message Sending and History
- Socket.IO Integration
- Online/Offline Presence Events
- Typing Indicator Events
- Centralized Error Handling
- Premium Dark-Themed Dashboard
- Responsive User Interface

## 🛠️ Technologies Used

### Frontend
- React.js
- Vite
- React Router DOM
- CSS3
- Fetch API
- Socket.IO Client

### Backend
- Node.js
- Express.js
- Socket.IO
- JSON Web Tokens (JWT)
- bcrypt
- dotenv
- CORS

### Data Storage
- JSON file-based storage

## 📁 Project Structure

```text
CHAT-SPHERE-CAPSTONE/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── Login.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
├── server/
│   ├── data/
│   │   ├── users.json
│   │   ├── rooms.json
│   │   └── messages.json
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── events/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── sockets/
│   │   └── utils/
│   │
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Open Project Folder

```bash
cd CHAT-SPHERE-CAPSTONE
```

### 3. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
PORT=5000
CLIENT_URL=http://localhost:5173

JWT_ACCESS_SECRET=your_private_access_secret
JWT_REFRESH_SECRET=your_private_refresh_secret

ACCESS_TOKEN_EXPIRES=15m
REFRESH_TOKEN_EXPIRES=7d

ADMIN_USERNAME=admin
ADMIN_EMAIL=admin@chatsphere.com
ADMIN_PASSWORD=your_private_admin_password
```

Replace the example secrets and admin password with your own private values.

Start backend:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 4. Setup Frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## 🔐 Authentication

ChatSphere uses JWT-based authentication.

- Users can register and log in.
- Passwords are hashed using bcrypt.
- Access tokens protect private API routes.
- Refresh tokens support token renewal.
- Admin-only middleware restricts administrative operations.

## 📡 API Routes

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/refresh` | Refresh token |
| POST | `/api/auth/logout` | Logout user |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/rooms` | Create room |
| GET | `/api/rooms/my-rooms` | Get user rooms |
| POST | `/api/rooms/:roomId/join` | Join group |
| POST | `/api/rooms/:roomId/leave` | Leave group |
| DELETE | `/api/rooms/:roomId` | Delete room (Admin) |
| POST | `/api/messages` | Send message |
| GET | `/api/messages/:roomId` | Get message history |

## 🧪 Testing

The project can be tested locally by:

1. Creating a new user account.
2. Logging into ChatSphere.
3. Creating a group room.
4. Sending messages.
5. Checking saved message history.
6. Testing protected API routes.
7. Testing admin-only routes.

## ⚠️ Storage Note

This project currently uses JSON files for data storage instead of MongoDB/Mongoose. MongoDB schemas, database relationships, aggregation pipelines, and database indexes are therefore not implemented in this version.

## 🎯 Project Objective

The main objective of ChatSphere is to understand and implement full-stack web development concepts, including REST APIs, authentication, authorization, frontend-backend integration, and Socket.IO communication.

## 👨‍💻 Developer

**Divyansh Singh**

B.Tech – Computer Science and Engineering

KR Mangalam University

School of Engineering & Technology

## 📄 License

This project is developed for educational and academic purposes.
