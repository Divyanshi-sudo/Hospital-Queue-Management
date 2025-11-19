#pragma once

#include <string>
#include <unordered_map>

class IDGenerator {
private:
    static std::unordered_map<std::string, int> idCounters;

public:
    // Generate patient ID in format DD/MM/YYYY/XXXX
    static std::string generatePatientId();

    // Reset counters (for testing)
    static void resetCounters();

private:
    // Convert number to 4-character alphabetic sequence
    static std::string numberToAlphabetic(int num);
};
