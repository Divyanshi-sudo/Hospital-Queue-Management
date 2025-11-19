# C++ Backend Specification
## Hospital Patient Queue Management System

This document outlines the C++ backend implementation required for the Hospital Patient Queue Management application.

---

## Data Structures

### 1. **Priority Queue (Max-Heap)**
**Purpose**: Manage patients according to severity level
- **Key**: Severity score (1-10)
- **Implementation**: Binary heap using array/vector
- **Operations**:
  - `insert(patient)` - Add patient to queue, O(log n)
  - `getNextPatient()` - Extract highest priority patient, O(log n)
  - `heapify()` - Maintain heap property after insertion/deletion

**Use Case**: When serving patients, always get the most critical patient first.

```cpp
// Pseudo-code structure
struct PatientNode {
    string id;
    string name;
    int age;
    int severity; // 1-10
    string department;
    string condition;
    long timestamp;
    string status; // "waiting" or "treated"
};

// Priority Queue implementation
class PatientPriorityQueue {
    vector<PatientNode> heap;
    
    void insert(PatientNode patient);
    PatientNode extractMax();
    void heapifyUp(int index);
    void heapifyDown(int index);
};
```

---

### 2. **Linked List / Array**
**Purpose**: Maintain complete patient records with insertion order
- **Maintain a sequential record** of all patients (both waiting and treated)
- **Use vector<PatientNode>** for dynamic array in C++
- **Keep insertion order** for audit trail and historical records

**Operations**:
- `addPatient(patient)` - O(1) amortized
- `updatePatientStatus(id, status)` - O(n) linear search or O(1) with hash map
- `getAllPatients()` - O(n)
- `getPatientsByStatus(status)` - O(n)

**Use Case**: Store complete records, maintain audit trail, retrieve all patients for the UI.

```cpp
class PatientRecordList {
    vector<PatientNode> records;
    
    void addPatient(PatientNode patient);
    PatientNode* findPatient(string id);
    void updateStatus(string id, string status);
    vector<PatientNode> getAllPatients();
    vector<PatientNode> getWaitingPatients();
    vector<PatientNode> getTreatedPatients();
};
```

---

### 3. **Hash Map**
**Purpose**: Quick patient lookup by ID
- **Key**: Patient ID (string)
- **Value**: Reference/pointer to PatientNode
- **Provides O(1) lookup** instead of O(n) linear search

**Operations**:
- `insert(id, patientNode)` - O(1) average
- `find(id)` - O(1) average
- `remove(id)` - O(1) average
- `exists(id)` - O(1) average

**Use Case**: Fast lookups when updating patient status or retrieving individual patient details.

```cpp
class PatientLookup {
    unordered_map<string, PatientNode*> patientMap;
    
    void addPatient(string id, PatientNode* patient);
    PatientNode* getPatient(string id);
    bool patientExists(string id);
    void removePatient(string id);
};
```

---

## API Endpoints

### 1. **GET /api/queue**
**Purpose**: Retrieve all patients and statistics
**Returns**:
```json
{
  "patients": [
    {
      "id": "patient-1",
      "name": "John Doe",
      "age": 45,
      "severity": "5-Moderate",
      "department": "Cardiology",
      "condition": "Heart condition",
      "status": "waiting",
      "timestamp": 1704067200000
    }
  ],
  "stats": {
    "waiting": 3,
    "treated": 5
  }
}
```

**Backend Logic**:
- Retrieve all patients from **PatientRecordList**
- Count waiting vs treated patients
- Return as JSON

---

### 2. **POST /api/patients**
**Purpose**: Add new patient to queue
**Request Body**:
```json
{
  "name": "Jane Smith",
  "age": 32,
  "severity": "3-Moderate",
  "department": "General",
  "condition": "Flu symptoms"
}
```

**Returns**:
```json
{
  "patient": {
    "id": "patient-2",
    "name": "Jane Smith",
    "age": 32,
    "severity": "3-Moderate",
    "department": "General",
    "condition": "Flu symptoms",
    "status": "waiting",
    "timestamp": 1704067260000
  }
}
```

**Backend Logic**:
1. Generate unique patient ID
2. Set status to "waiting"
3. Set timestamp to current time
4. **Insert into PatientPriorityQueue** (for priority ordering)
5. **Add to PatientRecordList** (for audit trail)
6. **Add to PatientLookup HashMap** (for quick access)
7. Return the created patient object

---

### 3. **PUT /api/patients/:patientId**
**Purpose**: Update patient status (waiting → treated)
**Request Body**:
```json
{
  "status": "treated"
}
```

**Returns**:
```json
{
  "patient": {
    "id": "patient-1",
    "name": "John Doe",
    "age": 45,
    "severity": "5-Moderate",
    "department": "Cardiology",
    "condition": "Heart condition",
    "status": "treated",
    "timestamp": 1704067200000
  }
}
```

**Backend Logic**:
1. **Look up patient ID in HashMap** - O(1) lookup
2. Update status in:
   - **PatientRecordList** - O(1) if pointer is maintained
   - **PatientLookup HashMap** - Update the value
3. If status changes from "waiting" to "treated", **remove from PriorityQueue**
4. Return updated patient

---

### 4. **GET /api/patients/:patientId**
**Purpose**: Get individual patient details
**Returns**:
```json
{
  "patient": {
    "id": "patient-1",
    "name": "John Doe",
    "age": 45,
    "severity": "5-Moderate",
    "department": "Cardiology",
    "condition": "Heart condition",
    "status": "waiting",
    "timestamp": 1704067200000
  }
}
```

**Backend Logic**:
1. **Look up patient ID in HashMap** - O(1)
2. Return patient details
3. Return 404 if not found

---

## Implementation Flow

### Adding a Patient
```
User submits form
  ↓
POST /api/patients
  ↓
C++ Backend:
  1. Generate ID
  2. Create PatientNode
  3. Insert into PatientPriorityQueue (by severity)
  4. Add to PatientRecordList (maintains all records)
  5. Insert into HashMap for quick lookup
  ↓
Return patient object to frontend
  ↓
Frontend updates UI with new patient in queue
```

### Serving a Patient (Getting Next in Queue)
```
Doctor clicks "Serve Next Patient"
  ↓
Call extractMax() from PatientPriorityQueue
  ↓
Returns patient with highest severity
  ↓
Update status to "treated" in all structures
  ↓
Return to frontend
```

### Data Structure Relationships
```
PatientPriorityQueue (Heap)
├─ Uses: Severity as priority key
└─ Purpose: Always get highest priority patient

PatientRecordList (Vector/Array)
├─ Maintains: All patients in insertion order
└─ Purpose: Complete audit trail, send all to UI

PatientLookup (HashMap)
├─ Maps: ID → PatientNode*
└─ Purpose: O(1) lookups for updates and retrieval
```

---

## Performance Requirements

| Operation | Data Structure | Time Complexity |
|-----------|----------------|-----------------|
| Add Patient | Heap + Array + HashMap | O(log n) |
| Get Next Patient (highest priority) | Heap | O(log n) |
| Update Patient Status | HashMap | O(1) |
| Get All Patients | Array | O(n) |
| Search Patient by ID | HashMap | O(1) average |
| Get Patients by Status | Array | O(n) |

---

## Technology Stack

- **Language**: C++17 or later
- **Web Framework**: Use any C++ HTTP framework
  - Options: Crow, pistache, beast, nlohmann/json for JSON
- **Build System**: CMake or similar
- **Standard Library Components**:
  - `std::vector<T>` - Dynamic array
  - `std::unordered_map<K, V>` - Hash map
  - Create custom heap for priority queue or use `std::priority_queue<T>`

---

## Example C++ Structure

```cpp
#include <unordered_map>
#include <vector>
#include <queue>
#include <string>

struct PatientNode {
    std::string id;
    std::string name;
    int age;
    int severity;
    std::string department;
    std::string condition;
    long timestamp;
    std::string status; // "waiting" or "treated"
};

// Comparator for priority queue (higher severity = higher priority)
struct ComparePatient {
    bool operator()(const PatientNode& a, const PatientNode& b) const {
        if (a.severity != b.severity) {
            return a.severity < b.severity; // Max heap by severity
        }
        return a.timestamp > b.timestamp; // Older patients first if same severity
    }
};

class HospitalQueueSystem {
private:
    // Priority Queue (Heap) - for patient priority ordering
    std::priority_queue<PatientNode, 
                       std::vector<PatientNode>, 
                       ComparePatient> patientQueue;
    
    // Array/Vector - for maintaining all records in order
    std::vector<PatientNode> allRecords;
    
    // Hash Map - for O(1) patient lookup by ID
    std::unordered_map<std::string, PatientNode*> patientLookup;
    
public:
    void addPatient(const PatientNode& patient);
    PatientNode* getPatientById(const std::string& id);
    PatientNode getNextPatient();
    void updatePatientStatus(const std::string& id, 
                            const std::string& status);
    std::vector<PatientNode> getAllPatients();
    std::vector<PatientNode> getWaitingPatients();
    std::vector<PatientNode> getTreatedPatients();
};
```

---

## Frontend Integration

The React frontend will call these endpoints:

1. **Startup**: `GET /api/queue` - Load all patients
2. **Add Patient**: `POST /api/patients` - Add to system
3. **Update Patient**: `PUT /api/patients/:id` - Mark as treated
4. **Get Details**: `GET /api/patients/:id` - Individual lookup

All requests return JSON responses with the `Patient` structure defined in `shared/api.ts`.
