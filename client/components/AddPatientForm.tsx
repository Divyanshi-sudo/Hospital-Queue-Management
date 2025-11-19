import { useState } from "react";
import { AddPatientRequest } from "@shared/api";

interface AddPatientFormProps {
  onAddPatient: (patient: AddPatientRequest) => void;
  isLoading?: boolean;
}

export default function AddPatientForm({
  onAddPatient,
  isLoading = false,
}: AddPatientFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    severity: "4-Moderate",
    department: "General",
    condition: "",
  });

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
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      formData.name.trim() &&
      formData.age &&
      formData.condition.trim()
    ) {
      onAddPatient({
        name: formData.name,
        age: parseInt(formData.age),
        severity: formData.severity,
        department: formData.department,
        condition: formData.condition,
      });
      setFormData({
        name: "",
        age: "",
        severity: "4-Moderate",
        department: "General",
        condition: "",
      });
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">Add Patient</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Patient Name
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter patient name"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Age
            </label>
            <input
              type="number"
              name="age"
              value={formData.age}
              onChange={handleChange}
              placeholder="Enter age"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Severity (1-10)
            </label>
            <select
              name="severity"
              value={formData.severity}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {severities.map((sev) => (
                <option key={sev} value={sev}>
                  {sev}
                </option>
              ))}
            </select>
          </div>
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
          {isLoading ? "Adding..." : "Add Patient to Queue"}
        </button>
      </form>
    </div>
  );
}
