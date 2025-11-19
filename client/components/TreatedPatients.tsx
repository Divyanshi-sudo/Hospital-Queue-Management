import { Patient } from "@shared/api";

interface TreatedPatientsProps {
  patients: Patient[];
  onDeletePatient?: (patientId: string) => void;
  isLoading?: boolean;
}

export default function TreatedPatients({
  patients,
  onDeletePatient,
  isLoading = false,
}: TreatedPatientsProps) {
  const treatedList = patients.filter((p) => p.status === "treated");

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-2">Treated Patients</h2>
      <p className="text-sm text-gray-600 mb-6">{treatedList.length} patients treated</p>

      {treatedList.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <span className="text-3xl">✓</span>
          </div>
          <p className="text-gray-600 font-medium">No treated patients yet</p>
          <p className="text-gray-500 text-sm">Serve patients from the queue</p>
        </div>
      ) : (
        <div className="space-y-3">
          {treatedList.map((patient) => (
            <div
              key={patient.id}
              className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg bg-green-50 hover:bg-green-100"
            >
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600 flex-shrink-0">
                <span className="text-lg">✓</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900">{patient.name}</p>
                <p className="text-sm text-gray-500">
                  ID: {patient.id}
                </p>
                <p className="text-sm text-gray-500">
                  {patient.age} years • {patient.department}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="inline-block px-3 py-1 bg-green-200 text-green-700 text-xs font-semibold rounded-full">
                  Treated
                </span>
                {onDeletePatient && (
                  <button
                    onClick={() => onDeletePatient(patient.id)}
                    disabled={isLoading}
                    className="bg-red-100 hover:bg-red-200 disabled:bg-red-100 text-red-700 font-semibold py-2 px-3 rounded-lg transition-colors text-sm"
                    title="Delete patient record"
                  >
                    🗑️
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
