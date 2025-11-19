import { useEffect, useState } from "react";
import { Patient } from "@shared/api";
import { getElapsedTime } from "@/lib/timeUtils";

interface CurrentQueueProps {
  patients: Patient[];
  onServePatient?: (patientId: string) => void;
  onClearQueue?: () => void;
  isLoading?: boolean;
}

export default function CurrentQueue({
  patients,
  onServePatient,
  onClearQueue,
  isLoading = false,
}: CurrentQueueProps) {
  const [currentTime, setCurrentTime] = useState<number>(Date.now());
  const waitingPatients = patients.filter((p) => p.status === "waiting");

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">Current Queue</h2>
          <p className="text-sm text-gray-600">
            {waitingPatients.length} patients waiting
          </p>
        </div>
        {waitingPatients.length > 0 && onClearQueue && (
          <button
            onClick={onClearQueue}
            disabled={isLoading}
            className="bg-red-100 hover:bg-red-200 disabled:bg-red-100 text-red-700 font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
          >
            Clear Queue
          </button>
        )}
      </div>

      {waitingPatients.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <span className="text-3xl">⏳</span>
          </div>
          <p className="text-gray-600 font-medium">No patients in queue</p>
          <p className="text-gray-500 text-sm">Add a patient to get started</p>
        </div>
      ) : (
        <div className="space-y-4">
          {waitingPatients.map((patient, index) => (
            <div
              key={patient.id}
              className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center font-bold text-blue-600 flex-shrink-0">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900">{patient.name}</p>
                    <p className="text-xs text-gray-600 mb-2">ID: {patient.id}</p>
                      <div className="grid grid-cols-2 gap-3 text-sm mb-3">
                        <div>
                          <p className="text-gray-500">Age</p>
                          <p className="font-medium text-gray-900">
                            {patient.age} years
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-500">Department</p>
                          <p className="font-medium text-gray-900">
                            {patient.department}
                          </p>
                        </div>
                      </div>
                      <div className="mb-3">
                        <p className="text-gray-500 text-sm">Condition</p>
                        <p className="font-medium text-gray-900">
                          {patient.condition}
                        </p>
                      </div>
                      <div className="bg-blue-50 rounded px-2 py-1 inline-block">
                        <p className="text-xs text-blue-600 font-semibold">
                          ⏱️ Waiting for {getElapsedTime(patient.timestamp)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 flex-shrink-0">
                    <span className="inline-block px-3 py-1 bg-yellow-100 text-yellow-700 text-xs font-semibold rounded-full text-center whitespace-nowrap">
                      {patient.severity}
                    </span>
                    {onServePatient && (
                    <button
                      onClick={() => onServePatient(patient.id)}
                      disabled={isLoading}
                      className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
                    >
                      Serve Patient
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
