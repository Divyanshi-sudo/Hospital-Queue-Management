#include "id_generator.h"
#include <chrono>
#include <iomanip>
#include <sstream>
#include <ctime>

std::unordered_map<std::string, int> IDGenerator::idCounters;

std::string IDGenerator::generatePatientId() {
    // Get current time
    auto now = std::chrono::system_clock::now();
    auto time = std::chrono::system_clock::to_time_t(now);
    
    // Format: DD/MM/YYYY
    std::stringstream ss;
    ss << std::put_time(std::localtime(&time), "%d/%m/%Y");
    std::string dateKey = ss.str();

    // Get counter for this date
    if (idCounters.find(dateKey) == idCounters.end()) {
        idCounters[dateKey] = 0;
    }

    // Generate alphabetic part
    std::string alphabetic = numberToAlphabetic(idCounters[dateKey]);
    idCounters[dateKey]++;

    return dateKey + "/" + alphabetic;
}

std::string IDGenerator::numberToAlphabetic(int num) {
    const std::string letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    std::string result;

    for (int i = 0; i < 4; i++) {
        result = letters[num % 26] + result;
        num = num / 26;
    }

    // Pad with 'A' to ensure 4 characters
    while (result.length() < 4) {
        result = "A" + result;
    }

    return result;
}

void IDGenerator::resetCounters() {
    idCounters.clear();
}
