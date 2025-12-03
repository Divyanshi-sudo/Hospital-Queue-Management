cmake_minimum_required(VERSION 3.10)
project(HospitalQueueBackend)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Find required packages
find_package(nlohmann_json 3.2.0 QUIET)
find_package(SQLite3 REQUIRED)
find_package(Threads REQUIRED)

# If nlohmann_json is not found, we'll include it as header-only
if(NOT nlohmann_json_FOUND)
    message(STATUS "nlohmann_json not found, using header-only mode")
endif()

# Add the executable
add_executable(hospital_queue_backend
    src/main.cpp
    src/server.cpp
    src/queue_manager.cpp
    src/id_generator.cpp
)

# Include directories
target_include_directories(hospital_queue_backend PRIVATE
    ${CMAKE_CURRENT_SOURCE_DIR}/include
    ${CMAKE_CURRENT_SOURCE_DIR}/third_party
    ${SQLITE3_INCLUDE_DIRS}
)

# Link against nlohmann_json if found, otherwise it's header-only
if(nlohmann_json_FOUND)
    target_link_libraries(hospital_queue_backend nlohmann_json::nlohmann_json)
endif()

# Link against SQLite3
target_link_libraries(hospital_queue_backend SQLite::SQLite3)

# Link against threads (required for Crow)
target_link_libraries(hospital_queue_backend Threads::Threads)

# Crow requires these definitions
target_compile_definitions(hospital_queue_backend PRIVATE CROW_ENABLE_SSL=0)

# Set output directory
set_target_properties(hospital_queue_backend PROPERTIES
    RUNTIME_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}/bin"
)

message(STATUS "C++ Hospital Queue Backend configured")
message(STATUS "Build with: cmake --build . --config Release")
message(STATUS "Run with: ./bin/hospital_queue_backend 3001")

