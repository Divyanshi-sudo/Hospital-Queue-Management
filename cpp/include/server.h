#pragma once

#include "queue_manager.h"
#include <memory>
#include <string>

class HTTPServer {
private:
    int port;
    std::unique_ptr<QueueManager> queueManager;
    bool running;

public:
    HTTPServer(int port);
    ~HTTPServer();

    void start();
    void stop();
};
