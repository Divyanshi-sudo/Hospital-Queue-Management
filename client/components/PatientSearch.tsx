import { useState } from "react";
import { Patient } from "@shared/api";

interface PatientSearchProps {
  patients?: Patient[];
  onSelectPatient: (patient: Patient) => void;
}

export default function PatientSearch({
  patients = [],
  onSelectPatient,
}: PatientSearchProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const filteredPatients = (patients || []).filter((p) =>
    p.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSearch = async (value: string) => {
    setSearchTerm(value);

    if (value.length === 0) {
      setIsOpen(false);
      setSearchError(null);
      return;
    }

    setIsOpen(true);

    // If we have matches in current patients, show them
    if (filteredPatients.length > 0) {
      setSearchError(null);
      return;
    }

    // If no matches in current list, try to search in database
    if (value.length > 2) {
      await searchPatientDatabase(value);
    }
  };

  const searchPatientDatabase = async (patientId: string) => {
    setIsSearching(true);
    setSearchError(null);

    try {
      const encodedId = encodeURIComponent(patientId);
      const response = await fetch(`/api/patients/${encodedId}`);

      if (response.ok) {
        const data = await response.json();
        if (data.patient) {
          // Found patient in database, select it to show history
          handleSelectPatient(data.patient);
        }
      } else if (response.status === 404) {
        setSearchError("Patient not found");
      } else {
        setSearchError("Error searching database");
      }
    } catch (error) {
      console.error("Search error:", error);
      setSearchError("Error searching for patient");
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectPatient = (patient: Patient) => {
    onSelectPatient(patient);
    setSearchTerm("");
    setIsOpen(false);
    setSearchError(null);
  };

  return (
    <div className="relative flex-1 max-w-md">
      <div className="relative">
        <input
          type="text"
          placeholder="Search by Patient ID..."
          value={searchTerm}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => searchTerm.length > 0 && setIsOpen(true)}
          className="w-full px-4 py-2 pl-10 bg-blue-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
        />
        <span className="absolute left-3 top-2.5 text-gray-600">
          {isSearching ? "⏳" : "🔍"}
        </span>
      </div>

      {isOpen && searchTerm.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-64 overflow-y-auto">
          {isSearching ? (
            <div className="px-4 py-6 text-center">
              <div className="inline-block">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
              </div>
              <p className="text-gray-500 mt-2 text-sm">Searching...</p>
            </div>
          ) : searchError ? (
            <div className="px-4 py-6 text-center">
              <p className="text-red-500 text-sm">{searchError}</p>
              <p className="text-gray-500 text-xs mt-2">
                Try entering a valid Patient ID (e.g., 15/01/2025/ABCD)
              </p>
            </div>
          ) : filteredPatients.length > 0 ? (
            <ul className="divide-y divide-gray-200">
              {filteredPatients.map((patient) => (
                <li key={patient.id}>
                  <button
                    onClick={() => handleSelectPatient(patient)}
                    className="w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors"
                  >
                    <p className="font-semibold text-gray-900">
                      {patient.name}
                    </p>
                    <p className="text-sm text-gray-600">ID: {patient.id}</p>
                    <p className="text-xs text-gray-500">
                      {patient.age} years • {patient.department} •{" "}
                      <span
                        className={
                          patient.status === "treated"
                            ? "text-green-600"
                            : "text-blue-600"
                        }
                      >
                        {patient.status.charAt(0).toUpperCase() +
                          patient.status.slice(1)}
                      </span>
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 py-6 text-center">
              <p className="text-gray-500 text-sm">
                No patients found with that ID
              </p>
              <p className="text-gray-400 text-xs mt-1">
                Searching database for history...
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
