#pragma once

#include <vector>
#include <unordered_map>
#include <string>
#include <queue>
#include <memory>

// Visit history structure
struct Visit {
    std::string patientId;
    std::string department;
    std::string condition;
    std::string severity;
    long long timestamp;
    std::string status; // "waiting" or "treated"
};

// Patient structure
struct Patient {
    std::string id;
    std::string name;
    int age;
    std::string severity;
    std::string department;
    std::string condition;
    std::string status; // "waiting" or "treated"
    long long timestamp;

    // Comparison operator for priority queue
    bool operator<(const Patient& other) const;
};

// Priority queue comparator
struct PatientComparator {
    bool operator()(const std::shared_ptr<Patient>& a,
                   const std::shared_ptr<Patient>& b) const;
};

class QueueManager {
private:
    std::vector<std::shared_ptr<Patient>> allRecords;
    std::priority_queue<std::shared_ptr<Patient>,
                       std::vector<std::shared_ptr<Patient>>,
                       PatientComparator> patientQueue;
    std::unordered_map<std::string, std::shared_ptr<Patient>> patientLookup;
    std::string dbPath;

    // Database helper methods
    bool initializeDatabase();
    bool addVisitToDatabase(const Visit& visit);
    bool updatePatientInDatabase(const std::string& id, const std::string& status);

public:
    QueueManager();
    ~QueueManager();

    // Add a new patient
    std::shared_ptr<Patient> addPatient(const std::string& name, int age,
                                       const std::string& severity,
                                       const std::string& department,
                                       const std::string& condition);

    // Get patient by ID
    std::shared_ptr<Patient> getPatientById(const std::string& id);

    // Update patient status
    bool updatePatientStatus(const std::string& id, const std::string& status);

    // Get next patient from queue
    std::shared_ptr<Patient> getNextPatient();

    // Get all patients
    std::vector<std::shared_ptr<Patient>> getAllPatients();

    // Get waiting patients
    std::vector<std::shared_ptr<Patient>> getWaitingPatients();

    // Get treated patients
    std::vector<std::shared_ptr<Patient>> getTreatedPatients();

    // Get patient visit history
    std::vector<Visit> getPatientHistory(const std::string& patientId);

    // Delete patient
    bool deletePatient(const std::string& id);

    // Get queue statistics
    struct QueueStats {
        int waiting;
        int treated;
    };
    QueueStats getStats();
};
