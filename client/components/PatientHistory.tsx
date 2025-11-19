import { Patient, Visit } from "@shared/api";
import { useEffect, useState } from "react";

interface PatientHistoryProps {
  patient: Patient;
  onClose: () => void;
}

export default function PatientHistory({
  patient,
  onClose,
}: PatientHistoryProps) {
  const [history, setHistory] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPatientHistory();
  }, [patient.id]);

  const fetchPatientHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      const encodedId = encodeURIComponent(patient.id);
      const response = await fetch(`/api/patients/${encodedId}/history`);

      if (!response.ok) {
        throw new Error("Failed to fetch patient history");
      }

      const data = await response.json();
      setHistory(data.history || []);
    } catch (err) {
      console.error("Error fetching patient history:", err);
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const statusColor =
    patient.status === "treated"
      ? "bg-green-50 border-green-200"
      : "bg-blue-50 border-blue-200";

  const statusBadgeColor =
    patient.status === "treated"
      ? "bg-green-100 text-green-700"
      : "bg-blue-100 text-blue-700";

  const getVisitStatusColor = (status: string) => {
    return status === "treated"
      ? "bg-green-50 border-l-4 border-green-500"
      : "bg-blue-50 border-l-4 border-blue-500";
  };

  const getVisitStatusBadge = (status: string) => {
    return status === "treated"
      ? "bg-green-100 text-green-700"
      : "bg-blue-100 text-blue-700";
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">{patient.name}</h2>
            <p className="text-blue-100 mt-1">Patient ID: {patient.id}</p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-blue-700 rounded-full p-2 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Status Badge */}
          <div className={`p-4 rounded-lg border-2 ${statusColor}`}>
            <span
              className={`inline-block px-4 py-2 rounded-full font-semibold text-sm ${statusBadgeColor}`}
            >
              {patient.status === "treated" ? "✓ Treated" : "⏳ Waiting"}
            </span>
          </div>

          {/* Patient Information Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Personal Information */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Personal Information
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="font-semibold text-gray-900">{patient.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Age</p>
                  <p className="font-semibold text-gray-900">
                    {patient.age} years
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Department</p>
                  <p className="font-semibold text-gray-900">
                    {patient.department}
                  </p>
                </div>
              </div>
            </div>

            {/* Medical Information */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Medical Information
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Severity Level</p>
                  <p className="font-semibold text-gray-900">
                    {patient.severity}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Condition</p>
                  <p className="font-semibold text-gray-900">
                    {patient.condition}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Timestamp Information */}
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <h3 className="text-sm font-bold text-gray-900 mb-2">
              Record Information
            </h3>
            <p className="text-sm text-gray-600">
              <span className="font-semibold">Date & Time:</span>{" "}
              {formatDate(patient.timestamp)}
            </p>
            <p className="text-sm text-gray-600 mt-2">
              <span className="font-semibold">Status:</span>{" "}
              {patient.status === "treated"
                ? "Successfully treated and discharged"
                : "Currently in queue awaiting treatment"}
            </p>
          </div>

          {/* Visit History */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Visit History {history.length > 0 && `(${history.length} visits)`}
            </h3>
            {loading ? (
              <div className="text-center py-8">
                <div className="inline-block">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                </div>
                <p className="text-gray-500 mt-2">Loading history...</p>
              </div>
            ) : error ? (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            ) : history.length === 0 ? (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
                <p className="text-gray-500">No visit history available</p>
              </div>
            ) : (
              <div className="space-y-4">
                {history.map((visit, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg ${getVisitStatusColor(visit.status)}`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span
                            className={`inline-block px-3 py-1 rounded-full font-semibold text-xs ${getVisitStatusBadge(
                              visit.status
                            )}`}
                          >
                            {visit.status === "treated" ? "✓ Treated" : "⏳ Waiting"}
                          </span>
                          <span className="text-xs font-semibold text-gray-600">
                            {formatDate(visit.timestamp)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <p className="text-xs text-gray-600 font-semibold">Department</p>
                        <p className="text-sm font-semibold text-gray-900">
                          {visit.department}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 font-semibold">Condition</p>
                        <p className="text-sm font-semibold text-gray-900">
                          {visit.condition}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 font-semibold">Severity</p>
                        <p className="text-sm font-semibold text-gray-900">
                          {visit.severity}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
