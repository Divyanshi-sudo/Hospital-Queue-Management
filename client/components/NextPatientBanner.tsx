import { Patient } from "@shared/api";

interface NextPatientBannerProps {
  nextPatient: Patient | null;
  onServeNext: () => void;
  isLoading?: boolean;
}

export default function NextPatientBanner({
  nextPatient,
  onServeNext,
  isLoading = false,
}: NextPatientBannerProps) {
  if (!nextPatient) {
    return null;
  }

  return (
    <div className="bg-red-50 border-l-4 border-red-500 rounded-lg p-4 mb-6 flex items-center justify-between">
      <div className="flex-1">
        <h3 className="text-red-700 font-bold text-sm mb-1">
          🚨 Next Patient to be Served
        </h3>
        <p className="text-lg font-bold text-gray-900">{nextPatient.name}</p>
        <p className="text-sm text-gray-600">
          Severity: {nextPatient.severity}
        </p>
      </div>

      <button
        onClick={onServeNext}
        disabled={isLoading}
        className="bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-bold py-2 px-6 rounded-lg transition-colors flex-shrink-0 ml-4"
      >
        {isLoading ? "Serving..." : "Serve Next"}
      </button>
    </div>
  );
}
