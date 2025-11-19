# Hospital Queue Management - C++ Backend

This is the C++ backend implementation for the Hospital Patient Queue Management system.

## Prerequisites

### Linux/macOS
- CMake 3.10 or higher
- C++17 compatible compiler (GCC 7+, Clang 5+, MSVC 2017+)
- nlohmann/json library (header-only)

### Windows
- Visual Studio 2017 or higher
- CMake 3.10 or higher

## Installation

### Step 1: Install Dependencies

**Ubuntu/Debian:**
```bash
sudo apt-get update
sudo apt-get install -y build-essential cmake nlohmann-json3-dev
```

**macOS (with Homebrew):**
```bash
brew install cmake nlohmann-json
```

**Windows:**
- Install Visual Studio Build Tools
- Install CMake from https://cmake.org/download/

### Step 2: Build the Project

```bash
# Navigate to the cpp directory
cd cpp

# Create a build directory
mkdir build
cd build

# Configure with CMake
cmake ..

# Build the project
cmake --build . --config Release
```

### Step 3: Run the Server

```bash
# On Linux/macOS
./bin/hospital_queue_backend 3001

# On Windows
.\bin\Release\hospital_queue_backend.exe 3001
```

The server will start on `http://localhost:3001`

## Docker Build

```bash
# Build Docker image
docker build -t hospital-queue-backend .

# Run Docker container
docker run -p 3001:3001 hospital-queue-backend
```

## API Endpoints

- `GET /api/queue` - Get all patients and statistics
- `POST /api/patients` - Add new patient
- `GET /api/patients/{id}` - Get patient details
- `PUT /api/patients/{id}` - Update patient status
- `DELETE /api/patients/{id}` - Delete patient

## Next Steps

### Recommended HTTP Libraries for Full Implementation

1. **Crow** - Modern C++ web framework (recommended)
   ```cpp
   #include "crow_all.h"
   ```

2. **Pistache** - REST framework
   ```cpp
   #include <pistache/endpoint.h>
   ```

3. **Beast** - HTTP library (part of Boost)
   ```cpp
   #include <boost/beast/http.hpp>
   ```

4. **asio** - Networking library
   ```cpp
   #include <asio.hpp>
   ```

### Current Status

The C++ backend currently provides:
- ✅ Data structures (Patient, QueueManager)
- ✅ Priority Queue implementation (Max-Heap with Emergency prioritization)
- ✅ Patient ID generation (DD/MM/YYYY/XXXX format)
- ✅ In-memory data storage
- ⏳ HTTP server implementation (needs library integration)

### Complete Implementation

To fully implement the HTTP server, follow these steps:

1. Choose and install an HTTP library (Crow recommended)
2. Replace the placeholder server.cpp with actual endpoint implementations
3. Implement JSON serialization using nlohmann/json
4. Add CORS support for frontend communication
5. Add proper error handling and validation

## Integration with Frontend

The React frontend is configured to use a configurable API endpoint:

Set the environment variable before running the frontend:
```bash
VITE_API_URL=http://localhost:3001 npm run dev
```

Or update the frontend configuration in `.env` file.

## Development Notes

- The in-memory storage is cleared when the server restarts
- For production, implement persistent storage (database)
- Consider adding authentication/authorization
- Implement request validation and error handling
- Add logging and monitoring

## Support

For questions about the API specification, refer to `CPP_BACKEND_SPEC.md` in the project root.
