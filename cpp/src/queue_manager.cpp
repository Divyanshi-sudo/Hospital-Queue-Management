#include "queue_manager.h"
#include "id_generator.h"
#include <algorithm>
#include <chrono>
#include <iostream>
#include <sqlite3.h>

bool Patient::operator<(const Patient& other) const {
    // Emergency department comes first
    bool thisIsEmergency = department == "Emergency";
    bool otherIsEmergency = other.department == "Emergency";
    
    if (thisIsEmergency != otherIsEmergency) {
        return thisIsEmergency < otherIsEmergency; // Emergency first
    }

    // Then sort by severity (descending)
    int thisSeverity = std::stoi(severity.substr(0, severity.find('-')));
    int otherSeverity = std::stoi(other.severity.substr(0, other.severity.find('-')));
    
    if (thisSeverity != otherSeverity) {
        return thisSeverity < otherSeverity; // Higher severity first
    }

    // Then by timestamp (ascending - oldest first)
    return timestamp > other.timestamp;
}

bool PatientComparator::operator()(const std::shared_ptr<Patient>& a,
                                   const std::shared_ptr<Patient>& b) const {
    return *b < *a; // Reverse comparison for max heap
}

QueueManager::QueueManager() : dbPath("hospital_queue.db") {
    initializeDatabase();
}

QueueManager::~QueueManager() = default;

bool QueueManager::initializeDatabase() {
    sqlite3 *db = nullptr;
    char *errMsg = nullptr;
    int rc;

    rc = sqlite3_open(dbPath.c_str(), &db);
    if (rc) {
        std::cerr << "Cannot open database: " << sqlite3_errmsg(db) << std::endl;
        return false;
    }

    // Create patients table
    const char* createPatientsTable = R"(
        CREATE TABLE IF NOT EXISTS patients (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            age INTEGER NOT NULL,
            severity TEXT NOT NULL,
            department TEXT NOT NULL,
            condition TEXT NOT NULL,
            status TEXT NOT NULL,
            timestamp INTEGER NOT NULL
        );
    )";

    rc = sqlite3_exec(db, createPatientsTable, nullptr, nullptr, &errMsg);
    if (rc != SQLITE_OK) {
        std::cerr << "SQL error creating patients table: " << errMsg << std::endl;
        sqlite3_free(errMsg);
        sqlite3_close(db);
        return false;
    }

    // Create visits table for patient history
    const char* createVisitsTable = R"(
        CREATE TABLE IF NOT EXISTS visits (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id TEXT NOT NULL,
            department TEXT NOT NULL,
            condition TEXT NOT NULL,
            severity TEXT NOT NULL,
            status TEXT NOT NULL,
            timestamp INTEGER NOT NULL,
            FOREIGN KEY (patient_id) REFERENCES patients(id)
        );
    )";

    rc = sqlite3_exec(db, createVisitsTable, nullptr, nullptr, &errMsg);
    if (rc != SQLITE_OK) {
        std::cerr << "SQL error creating visits table: " << errMsg << std::endl;
        sqlite3_free(errMsg);
        sqlite3_close(db);
        return false;
    }

    sqlite3_close(db);
    return true;
}

bool QueueManager::addVisitToDatabase(const Visit& visit) {
    sqlite3 *db = nullptr;
    sqlite3_stmt *stmt = nullptr;
    int rc;

    rc = sqlite3_open(dbPath.c_str(), &db);
    if (rc) {
        std::cerr << "Cannot open database: " << sqlite3_errmsg(db) << std::endl;
        return false;
    }

    const char* insertVisit = "INSERT INTO visits (patient_id, department, condition, severity, status, timestamp) VALUES (?, ?, ?, ?, ?, ?);";
    
    rc = sqlite3_prepare_v2(db, insertVisit, -1, &stmt, nullptr);
    if (rc != SQLITE_OK) {
        std::cerr << "SQL error preparing insert: " << sqlite3_errmsg(db) << std::endl;
        sqlite3_close(db);
        return false;
    }

    sqlite3_bind_text(stmt, 1, visit.patientId.c_str(), -1, SQLITE_STATIC);
    sqlite3_bind_text(stmt, 2, visit.department.c_str(), -1, SQLITE_STATIC);
    sqlite3_bind_text(stmt, 3, visit.condition.c_str(), -1, SQLITE_STATIC);
    sqlite3_bind_text(stmt, 4, visit.severity.c_str(), -1, SQLITE_STATIC);
    sqlite3_bind_text(stmt, 5, visit.status.c_str(), -1, SQLITE_STATIC);
    sqlite3_bind_int64(stmt, 6, visit.timestamp);

    rc = sqlite3_step(stmt);
    sqlite3_finalize(stmt);
    sqlite3_close(db);

    return rc == SQLITE_DONE;
}

bool QueueManager::updatePatientInDatabase(const std::string& id, const std::string& status) {
    sqlite3 *db = nullptr;
    sqlite3_stmt *stmt = nullptr;
    int rc;

    rc = sqlite3_open(dbPath.c_str(), &db);
    if (rc) {
        std::cerr << "Cannot open database: " << sqlite3_errmsg(db) << std::endl;
        return false;
    }

    const char* updatePatient = "UPDATE patients SET status = ? WHERE id = ?;";
    
    rc = sqlite3_prepare_v2(db, updatePatient, -1, &stmt, nullptr);
    if (rc != SQLITE_OK) {
        std::cerr << "SQL error preparing update: " << sqlite3_errmsg(db) << std::endl;
        sqlite3_close(db);
        return false;
    }

    sqlite3_bind_text(stmt, 1, status.c_str(), -1, SQLITE_STATIC);
    sqlite3_bind_text(stmt, 2, id.c_str(), -1, SQLITE_STATIC);

    rc = sqlite3_step(stmt);
    sqlite3_finalize(stmt);
    sqlite3_close(db);

    return rc == SQLITE_DONE;
}

std::shared_ptr<Patient> QueueManager::addPatient(
    const std::string& name, int age,
    const std::string& severity,
    const std::string& department,
    const std::string& condition) {
    
    auto patient = std::make_shared<Patient>();
    patient->id = IDGenerator::generatePatientId();
    patient->name = name;
    patient->age = age;
    patient->severity = severity;
    patient->department = department;
    patient->condition = condition;
    patient->status = "waiting";
    patient->timestamp = std::chrono::system_clock::now().time_since_epoch().count() / 1000000;

    // Add to database
    sqlite3 *db = nullptr;
    sqlite3_stmt *stmt = nullptr;
    int rc;

    rc = sqlite3_open(dbPath.c_str(), &db);
    if (rc == SQLITE_OK) {
        const char* insertPatient = "INSERT INTO patients (id, name, age, severity, department, condition, status, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?);";
        
        if (sqlite3_prepare_v2(db, insertPatient, -1, &stmt, nullptr) == SQLITE_OK) {
            sqlite3_bind_text(stmt, 1, patient->id.c_str(), -1, SQLITE_STATIC);
            sqlite3_bind_text(stmt, 2, patient->name.c_str(), -1, SQLITE_STATIC);
            sqlite3_bind_int(stmt, 3, patient->age);
            sqlite3_bind_text(stmt, 4, patient->severity.c_str(), -1, SQLITE_STATIC);
            sqlite3_bind_text(stmt, 5, patient->department.c_str(), -1, SQLITE_STATIC);
            sqlite3_bind_text(stmt, 6, patient->condition.c_str(), -1, SQLITE_STATIC);
            sqlite3_bind_text(stmt, 7, patient->status.c_str(), -1, SQLITE_STATIC);
            sqlite3_bind_int64(stmt, 8, patient->timestamp);

            sqlite3_step(stmt);
            sqlite3_finalize(stmt);
        }
        sqlite3_close(db);
    }

    // Also add as a visit history record
    Visit visit{patient->id, department, condition, severity, patient->timestamp, "waiting"};
    addVisitToDatabase(visit);

    // Add to all records
    allRecords.push_back(patient);

    // Add to priority queue
    patientQueue.push(patient);

    // Add to lookup map
    patientLookup[patient->id] = patient;

    return patient;
}

std::shared_ptr<Patient> QueueManager::getPatientById(const std::string& id) {
    auto it = patientLookup.find(id);
    if (it != patientLookup.end()) {
        return it->second;
    }
    return nullptr;
}

bool QueueManager::updatePatientStatus(const std::string& id, const std::string& status) {
    auto patient = getPatientById(id);
    if (!patient) {
        return false;
    }
    patient->status = status;
    updatePatientInDatabase(id, status);

    // Add to visit history
    Visit visit{id, patient->department, patient->condition, patient->severity, patient->timestamp, status};
    addVisitToDatabase(visit);

    return true;
}

std::shared_ptr<Patient> QueueManager::getNextPatient() {
    // Reconstruct queue with only waiting patients (since priority queue doesn't support removal)
    std::priority_queue<std::shared_ptr<Patient>,
                       std::vector<std::shared_ptr<Patient>>,
                       PatientComparator> tempQueue;

    for (const auto& patient : allRecords) {
        if (patient->status == "waiting") {
            tempQueue.push(patient);
        }
    }

    if (tempQueue.empty()) {
        return nullptr;
    }

    return tempQueue.top();
}

std::vector<std::shared_ptr<Patient>> QueueManager::getAllPatients() {
    return allRecords;
}

std::vector<std::shared_ptr<Patient>> QueueManager::getWaitingPatients() {
    std::vector<std::shared_ptr<Patient>> result;
    for (const auto& patient : allRecords) {
        if (patient->status == "waiting") {
            result.push_back(patient);
        }
    }
    return result;
}

std::vector<std::shared_ptr<Patient>> QueueManager::getTreatedPatients() {
    std::vector<std::shared_ptr<Patient>> result;
    for (const auto& patient : allRecords) {
        if (patient->status == "treated") {
            result.push_back(patient);
        }
    }
    return result;
}

std::vector<Visit> QueueManager::getPatientHistory(const std::string& patientId) {
    std::vector<Visit> history;
    sqlite3 *db = nullptr;
    sqlite3_stmt *stmt = nullptr;
    int rc;

    rc = sqlite3_open(dbPath.c_str(), &db);
    if (rc) {
        std::cerr << "Cannot open database: " << sqlite3_errmsg(db) << std::endl;
        return history;
    }

    const char* selectVisits = "SELECT patient_id, department, condition, severity, status, timestamp FROM visits WHERE patient_id = ? ORDER BY timestamp ASC;";
    
    rc = sqlite3_prepare_v2(db, selectVisits, -1, &stmt, nullptr);
    if (rc != SQLITE_OK) {
        std::cerr << "SQL error preparing select: " << sqlite3_errmsg(db) << std::endl;
        sqlite3_close(db);
        return history;
    }

    sqlite3_bind_text(stmt, 1, patientId.c_str(), -1, SQLITE_STATIC);

    while (sqlite3_step(stmt) == SQLITE_ROW) {
        Visit visit;
        visit.patientId = reinterpret_cast<const char*>(sqlite3_column_text(stmt, 0));
        visit.department = reinterpret_cast<const char*>(sqlite3_column_text(stmt, 1));
        visit.condition = reinterpret_cast<const char*>(sqlite3_column_text(stmt, 2));
        visit.severity = reinterpret_cast<const char*>(sqlite3_column_text(stmt, 3));
        visit.status = reinterpret_cast<const char*>(sqlite3_column_text(stmt, 4));
        visit.timestamp = sqlite3_column_int64(stmt, 5);
        
        history.push_back(visit);
    }

    sqlite3_finalize(stmt);
    sqlite3_close(db);

    return history;
}

bool QueueManager::deletePatient(const std::string& id) {
    auto patient = getPatientById(id);
    if (!patient) {
        return false;
    }

    // Remove from database
    sqlite3 *db = nullptr;
    sqlite3_stmt *stmt = nullptr;
    int rc;

    rc = sqlite3_open(dbPath.c_str(), &db);
    if (rc == SQLITE_OK) {
        const char* deletePatient = "DELETE FROM patients WHERE id = ?;";
        
        if (sqlite3_prepare_v2(db, deletePatient, -1, &stmt, nullptr) == SQLITE_OK) {
            sqlite3_bind_text(stmt, 1, id.c_str(), -1, SQLITE_STATIC);
            sqlite3_step(stmt);
            sqlite3_finalize(stmt);
        }
        sqlite3_close(db);
    }

    // Remove from lookup
    patientLookup.erase(id);

    // Remove from records
    allRecords.erase(
        std::remove_if(allRecords.begin(), allRecords.end(),
                      [&id](const std::shared_ptr<Patient>& p) { return p->id == id; }),
        allRecords.end());

    return true;
}

QueueManager::QueueStats QueueManager::getStats() {
    QueueStats stats{0, 0};
    for (const auto& patient : allRecords) {
        if (patient->status == "waiting") {
            stats.waiting++;
        } else if (patient->status == "treated") {
            stats.treated++;
        }
    }
    return stats;
}
