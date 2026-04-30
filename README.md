
# CodeSync

CodeSync is a sleek, real-time collaborative code editor designed to provide a seamless pair-programming experience. Built with modern web technologies, it features a professional dark-themed IDE layout, live typing indicators, and instant document synchronization across multiple browsers.

## Features

- **Real-Time Collaboration**: Instantaneously sync code across multiple clients using robust WebSocket connections.
- **Modern IDE Interface**: A premium dark-mode interface built with Tailwind CSS and powered by the Monaco Editor (the same editor that powers VS Code).
- **Live Awareness**: See exactly who is in your workspace with an "Active Users" sidebar, complete with real-time "typing..." indicators.
- **Export Capabilities**: Instantly download the collaborative code to your local machine with the click of a button.
- **Clean Navigation**: Leave workspaces gracefully with instant network status updates.
- **Dockerized**: Fully containerized using a multi-stage Docker build for lightning-fast deployments.




## 📸 Project UI
<img src="https://github.com/user-attachments/assets/fa7f98b9-855f-49c4-9182-aa6ce1583580" alt="Project UI" width="100%" />



## Tech Stack

**Frontend:**
- React (Vite)
- Tailwind CSS
- `@monaco-editor/react` (Code Editor)
- `yjs` & `y-monaco` (CRDT-based synchronization)
- `y-socket.io` (Client-side WebSocket provider)

**Backend:**
- Node.js & Express
- Socket.io
- `y-socket.io` (Server-side Yjs synchronization)

**Infrastructure:**
- Docker & Docker Compose

## Getting Started

### Running Locally (Development)

1. **Start the Backend server**
   Open a terminal, navigate to the backend directory, install dependencies, and run the server:
   ```bash
   cd backend
   npm install
   npm start
   ```
   *(The backend server will run on `http://localhost:3000`)*

2. **Start the Frontend development server**
   Open a new terminal window, navigate to the frontend directory, install dependencies, and start Vite:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   *(The frontend will be accessible at `http://localhost:5173`)*

### Running via Docker (Production)

The project includes an optimized, multi-stage `Dockerfile` that packages both the built React frontend and the Node.js backend into a single, lightweight container.

1. **Build the Docker image**
   From the root directory of the project:
   ```bash
   docker build -t codesync .
   ```

2. **Run the container**
   ```bash
   docker run -p 3000:3000 codesync
   ```
   *(Access the application at `http://localhost:3000`)*

## How it Works

CodeSync relies on **Yjs**, a high-performance CRDT (Conflict-free Replicated Data Type) implementation. When multiple users type in the Monaco Editor simultaneously, Yjs intelligently merges their keystrokes without conflicts. 

The `y-socket.io` library is used to broadcast these highly compressed binary state updates, as well as "awareness" events (like presence and typing status), directly between the clients and the Node.js backend over WebSockets.


