#pragma once

#include "queue_manager.h"
#include <memory>
#include <string>

class HTTPServer {
private:
    int port;
    std::unique_ptr<QueueManager> queueManager;

public:
    explicit HTTPServer(int port = 3001);
    ~HTTPServer();

    // Start the server (blocking call)
    void start();

    // Stop the server
    void stop();

private:
    // HTTP request handlers
    std::string handleGetQueue();
    std::string handleAddPatient(const std::string& body);
    std::string handleUpdatePatientStatus(const std::string& patientId, const std::string& body);
    std::string handleGetPatient(const std::string& patientId);
    std::string handleDeletePatient(const std::string& patientId);

    // Helper functions
    std::string jsonResponse(const std::string& content, int statusCode = 200);
    std::string errorResponse(const std::string& message, int statusCode = 400);
};
