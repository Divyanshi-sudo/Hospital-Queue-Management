#include "server.h"
#include <iostream>
#include <sstream>
#include <nlohmann/json.hpp>

// cpp-httplib is header-only, simple HTTP library
// Disable OpenSSL and compression to avoid dependencies
#ifdef CPPHTTPLIB_OPENSSL_SUPPORT
#undef CPPHTTPLIB_OPENSSL_SUPPORT
#endif
#ifdef CPPHTTPLIB_ZLIB_SUPPORT
#undef CPPHTTPLIB_ZLIB_SUPPORT
#endif
#ifdef CPPHTTPLIB_BROTLI_SUPPORT
#undef CPPHTTPLIB_BROTLI_SUPPORT
#endif
#include "httplib.h"

using json = nlohmann::json;

HTTPServer::HTTPServer(int port) : port(port), running(false) {
    queueManager = std::make_unique<QueueManager>();
}

HTTPServer::~HTTPServer() = default;

// Helper function to convert Patient to JSON
json patientToJson(const std::shared_ptr<Patient>& patient) {
    return json{
        {"id", patient->id},
        {"name", patient->name},
        {"age", patient->age},
        {"severity", patient->severity},
        {"department", patient->department},
        {"condition", patient->condition},
        {"status", patient->status},
        {"timestamp", patient->timestamp}
    };
}

void HTTPServer::start() {
    std::cout << "C++ Hospital Queue Backend Server" << std::endl;
    std::cout << "===================================" << std::endl;
    std::cout << "Port: " << port << std::endl;
    std::cout << "Status: Starting..." << std::endl;
    std::cout << std::endl;
    std::cout << "API Endpoints:" << std::endl;
    std::cout << "  GET    /api/queue" << std::endl;
    std::cout << "  POST   /api/patients" << std::endl;
    std::cout << "  GET    /api/patients/<id>" << std::endl;
    std::cout << "  PUT    /api/patients/<id>" << std::endl;
    std::cout << "  DELETE /api/patients/<id>" << std::endl;
    std::cout << std::endl;

    httplib::Server svr;
    running = true;

    // CORS middleware
    svr.set_default_headers({
        {"Access-Control-Allow-Origin", "*"},
        {"Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS"},
        {"Access-Control-Allow-Headers", "Content-Type"}
    });

    // OPTIONS handler for CORS preflight
    svr.Options("/api/.*", [](const httplib::Request& req, httplib::Response& res) {
        res.status = 204;
    });

    // GET /api/queue - Get all patients and statistics
    svr.Get("/api/queue", [this](const httplib::Request& req, httplib::Response& res) {
        auto patients = queueManager->getAllPatients();
        auto stats = queueManager->getStats();

        json patientsJson = json::array();
        for (const auto& patient : patients) {
            patientsJson.push_back(patientToJson(patient));
        }

        json response = {
            {"patients", patientsJson},
            {"stats", {
                {"waiting", stats.waiting},
                {"treated", stats.treated}
            }}
        };

        res.set_content(response.dump(), "application/json");
    });

    // POST /api/patients - Add new patient
    svr.Post("/api/patients", [this](const httplib::Request& req, httplib::Response& res) {
        try {
            auto body = json::parse(req.body);
            
            std::string name = body["name"];
            int age = body["age"];
            std::string severity = body["severity"];
            std::string department = body["department"];
            std::string condition = body["condition"];

            auto patient = queueManager->addPatient(name, age, severity, department, condition);

            json response = {
                {"patient", patientToJson(patient)}
            };

            res.status = 201;
            res.set_content(response.dump(), "application/json");
        } catch (const std::exception& e) {
            json error = {{"error", e.what()}};
            res.status = 400;
            res.set_content(error.dump(), "application/json");
        }
    });

    // GET /api/patients/:id - Get patient by ID
    svr.Get(R"(/api/patients/(.+))", [this](const httplib::Request& req, httplib::Response& res) {
        std::string patientId = req.matches[1];
        auto patient = queueManager->getPatientById(patientId);
        
        if (!patient) {
            json error = {{"error", "Patient not found"}};
            res.status = 404;
            res.set_content(error.dump(), "application/json");
            return;
        }

        json response = {
            {"patient", patientToJson(patient)}
        };

        res.set_content(response.dump(), "application/json");
    });

    // PUT /api/patients/:id - Update patient status
    svr.Put(R"(/api/patients/(.+))", [this](const httplib::Request& req, httplib::Response& res) {
        try {
            std::string patientId = req.matches[1];
            auto body = json::parse(req.body);
            std::string status = body["status"];

            if (!queueManager->updatePatientStatus(patientId, status)) {
                json error = {{"error", "Patient not found"}};
                res.status = 404;
                res.set_content(error.dump(), "application/json");
                return;
            }

            auto patient = queueManager->getPatientById(patientId);
            json response = {
                {"patient", patientToJson(patient)}
            };

            res.set_content(response.dump(), "application/json");
        } catch (const std::exception& e) {
            json error = {{"error", e.what()}};
            res.status = 400;
            res.set_content(error.dump(), "application/json");
        }
    });

    // DELETE /api/patients/:id - Delete patient
    svr.Delete(R"(/api/patients/(.+))", [this](const httplib::Request& req, httplib::Response& res) {
        std::string patientId = req.matches[1];
        
        if (!queueManager->deletePatient(patientId)) {
            json error = {{"error", "Patient not found"}};
            res.status = 404;
            res.set_content(error.dump(), "application/json");
            return;
        }

        json response = {{"message", "Patient deleted successfully"}};
        res.set_content(response.dump(), "application/json");
    });

    std::cout << "Status: Ready to accept connections" << std::endl;
    std::cout << std::endl;

    // Start the server (blocking call)
    svr.listen("0.0.0.0", port);
}

void HTTPServer::stop() {
    running = false;
    std::cout << "Server stopped" << std::endl;
}
