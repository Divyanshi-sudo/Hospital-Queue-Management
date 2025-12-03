# Hospital Queue Management System

A modern hospital patient queue management system with a **React frontend** and a **C++ backend**.

## Quick Start

You will need two terminal windows to run the application.

### Terminal 1: Start the Backend
We've provided a script to build and run the C++ backend:

```bash
cd cpp/build
./bin/hospital_queue_backend 3001
```

### Terminal 2: Start the Frontend

```bash
npm run dev
```

Open [http://localhost:8080](http://localhost:8080) in your browser.

## Overview

This application manages patient queues in a hospital setting. It allows staff to:
- Add new patients to the queue (with severity levels).
- View the current queue and patient statistics.
- Treat patients (remove them from the queue).
- View patient history.

The system uses a **Priority Queue** (Max-Heap) to ensure critical patients are seen first, regardless of arrival time.

## Architecture

### Frontend
- **Framework**: React (Vite)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Communication**: REST API (via `cpp-httplib` in C++)

### Backend
- **Language**: C++17
- **HTTP Server**: `cpp-httplib` (Header-only, multi-threaded)
- **JSON Parsing**: `nlohmann/json`
- **Database**: SQLite3 (Persistent storage)
- **Build System**: CMake

## C++ Backend Implementation

The backend is located in the `cpp/` directory. Here's how it works:

### 1. Main Entry Point (`src/main.cpp`)
The `main.cpp` file is the entry point of the application. It:
- Parses command-line arguments (port number).
- Instantiates the `HTTPServer` class.
- Sets up signal handlers (Ctrl+C) for graceful shutdown.
- Starts the server and keeps the main thread alive.

```cpp
// Simplified main.cpp logic
int main(int argc, char* argv[]) {
    int port = 3001;
    HTTPServer* server = new HTTPServer(port);
    server->start(); // Starts server in a new thread
    
    // Keep running until signal received
    while(true) std::this_thread::sleep_for(std::chrono::seconds(1));
}
```

### 2. HTTP Server (`src/server.cpp`)
The `HTTPServer` class uses `cpp-httplib` to handle HTTP requests. It defines the API endpoints:
- `GET /api/queue`: Returns all patients and stats.
- `POST /api/patients`: Adds a new patient.
- `PUT /api/patients/:id`: Updates patient status (e.g., to "treated").
- `DELETE /api/patients/:id`: Removes a patient.

It handles **CORS** (Cross-Origin Resource Sharing) to allow the React frontend (running on a different port) to communicate with it.

### 3. Queue Manager (`src/queue_manager.cpp`)
This is the core logic of the application. It manages:
- **Priority Queue**: A max-heap that orders patients by severity (Emergency > Critical > Moderate > Low) and then by arrival time.
- **Patient Records**: A vector of all patients for audit trails.
- **Lookup Map**: A hash map for O(1) access to patients by ID.
- **SQLite Database**: Persists patient data and visit history to `hospital_queue.db`.

## Prerequisites

- **Node.js** (for frontend)
- **CMake** (for building backend)
- **C++ Compiler** (GCC, Clang, or MSVC)
- **SQLite3** (Library)

## Manual Build & Run Instructions

If you prefer not to use the `start_backend.sh` script, here are the manual steps:

### 1. Build the C++ Backend

```bash
cd cpp
mkdir -p build
cd build
cmake ..
cmake --build . --config Release
```

### 2. Run the C++ Backend

```bash
# From cpp/build directory
./bin/hospital_queue_backend 3001
```
The server will start on `http://localhost:3001`.

### 3. Run the Frontend

Open a new terminal window:

```bash
# Install dependencies (first time only)
npm install

# Start development server
npm run dev
```
The frontend will start on `http://localhost:8080` and connect to the C++ backend.

## Project Structure

```
.
├── client/                 # React Frontend source
├── cpp/                    # C++ Backend source
│   ├── include/            # Header files
│   │   ├── httplib.h       # HTTP library
│   │   ├── json.hpp        # JSON library
│   │   └── ...
│   ├── src/                # Source files
│   │   ├── main.cpp        # Entry point
│   │   ├── server.cpp      # HTTP server implementation
│   │   └── queue_manager.cpp # Logic & Data structures
│   ├── CMakeLists.txt      # Build configuration
│   └── BUILD.md            # Detailed build instructions
├── package.json            # Frontend dependencies
├── vite.config.ts          # Vite configuration
└── .env                    # Environment variables
```
