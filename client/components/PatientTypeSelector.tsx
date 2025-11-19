interface PatientTypeSelectorProps {
  patientType: "new" | "existing";
  onTypeChange: (type: "new" | "existing") => void;
}

export default function PatientTypeSelector({
  patientType,
  onTypeChange,
}: PatientTypeSelectorProps) {
  return (
    <div className="bg-white rounded-lg shadow p-6 mb-6">
      <h2 className="text-lg font-bold text-gray-900 mb-4">Patient Status</h2>
      <div className="flex gap-4">
        <button
          onClick={() => onTypeChange("new")}
          className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
            patientType === "new"
              ? "bg-blue-600 text-white shadow-lg"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          ➕ New Patient
        </button>
        <button
          onClick={() => onTypeChange("existing")}
          className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
            patientType === "existing"
              ? "bg-blue-600 text-white shadow-lg whitespace-nowrap"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200 whitespace-nowrap"
          }`}
        >
          👤 Existing Patient
        </button>
      </div>
      <p className="text-xs text-gray-600 mt-3">
        {patientType === "new"
          ? "Register a new patient and add them to the queue"
          : "Add a new visit record for an existing patient"}
      </p>
    </div>
  );
}
