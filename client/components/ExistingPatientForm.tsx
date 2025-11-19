import { useState } from "react";
import { API_URL } from "@/config/api";

interface ExistingPatientFormProps {
  isLoading?: boolean;
  onAddVisit?: () => void;
}

interface AddExistingPatientRequest {
  patientId: string;
  severity: string;
  department: string;
  condition: string;
}

export default function ExistingPatientForm({
  isLoading = false,
  onAddVisit,
}: ExistingPatientFormProps) {
  const [formData, setFormData] = useState({
    patientId: "",
    severity: "4-Moderate",
    department: "General",
    condition: "",
  });
  const [error, setError] = useState<string | null>(null);

  const departments = [
    "General",
    "Cardiology",
    "Neurology",
    "Surgery",
    "Emergency",
    "Pediatrics",
    "Orthopedics",
    "Psychiatry",
    "Dermatology",
    "ENT",
    "Gynecology",
    "Ophthalmology",
    "Pathology",
    "Radiology",
    "Oncology",
  ];

  const severities = [
    "1-Low Risk",
    "2-Low",
    "3-Mild",
    "4-Moderate",
    "5-Moderate",
    "6-High",
    "7-High Risk",
    "8-Critical",
    "9-Very Critical",
    "10-Life Threatening",
  ];

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.patientId.trim() ||
      !formData.condition.trim()
    ) {
      setError("Please fill in all required fields");
      return;
    }

    handleAddVisit({
      patientId: formData.patientId,
      severity: formData.severity,
      department: formData.department,
      condition: formData.condition,
    });
  };

  const handleAddVisit = async (visitData: AddExistingPatientRequest) => {
    try {
      const encodedId = encodeURIComponent(visitData.patientId);
      const response = await fetch(`${API_URL}/api/patients/${encodedId}/visit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          severity: visitData.severity,
          department: visitData.department,
          condition: visitData.condition,
        }),
      });

      if (response.ok) {
        setFormData({
          patientId: "",
          severity: "4-Moderate",
          department: "General",
          condition: "",
        });
        setError(null);
        if (onAddVisit) {
          onAddVisit();
        }
      } else if (response.status === 404) {
        setError(
          "Patient ID not found. Please verify the ID exists in the system."
        );
      } else {
        setError("Error adding visit record");
      }
    } catch (error) {
      console.error("Error adding visit:", error);
      setError("Error adding visit record");
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">
        Add Visit for Existing Patient
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Patient ID
          </label>
          <input
            type="text"
            name="patientId"
            value={formData.patientId}
            onChange={handleChange}
            placeholder="e.g., 15/01/2025/ABCD"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            required
          />
          <p className="text-xs text-gray-600 mt-1">
            Enter the unique patient ID from their previous record
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Severity (1-10)
            </label>
            <select
              name="severity"
              value={formData.severity}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              {severities.map((sev) => (
                <option key={sev} value={sev}>
                  {sev}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Department
            </label>
            <select
              name="department"
              value={formData.department}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Disease / Condition
          </label>
          <textarea
            name="condition"
            value={formData.condition}
            onChange={handleChange}
            placeholder="Enter disease or medical condition"
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 rounded-lg transition-colors"
        >
          {isLoading ? "Adding..." : "✓ Add to Queue"}
        </button>
      </form>
    </div>
  );
}
