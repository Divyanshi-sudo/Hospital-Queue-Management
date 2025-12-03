#include "server.h"
#include <iostream>
#include <csignal>
#include <thread>
#include <chrono>

HTTPServer* gServer = nullptr;

void signalHandler(int sig) {
    std::cout << "\nShutting down server..." << std::endl;
    if (gServer) {
        gServer->stop();
    }
    exit(0);
}

int main(int argc, char* argv[]) {
    int port = 3001; // Default port

    // Parse command line arguments
    if (argc > 1) {
        try {
            port = std::stoi(argv[1]);
        } catch (const std::exception& e) {
            std::cerr << "Invalid port number: " << argv[1] << std::endl;
            return 1;
        }
    }

    // Register signal handler
    std::signal(SIGINT, signalHandler);

    try {
        gServer = new HTTPServer(port);
        gServer->start();

        // Keep server running
        while (true) {
            std::this_thread::sleep_for(std::chrono::seconds(1));
        }
    } catch (const std::exception& e) {
        std::cerr << "Error: " << e.what() << std::endl;
        return 1;
    }

    delete gServer;
    return 0;
}
