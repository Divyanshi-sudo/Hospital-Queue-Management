import { useEffect, useState } from "react";
import PatientSearch from "./PatientSearch";
import { Patient } from "@shared/api";
import { getCurrentISTTime, getCurrentISTDate } from "@/lib/timeUtils";

interface HeaderProps {
  queueCount: number;
  treatedCount: number;
  patients: Patient[];
  onPatientSelect: (patient: Patient) => void;
}

export default function Header({
  queueCount,
  treatedCount,
  patients,
  onPatientSelect,
}: HeaderProps) {
  const [currentTime, setCurrentTime] = useState<string>("");
  const [currentDate, setCurrentDate] = useState<string>("");

  useEffect(() => {
    // Set initial time
    setCurrentTime(getCurrentISTTime());
    setCurrentDate(getCurrentISTDate());

    // Update time every second
    const interval = setInterval(() => {
      setCurrentTime(getCurrentISTTime());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <header className="backdrop-blur-md bg-white bg-opacity-10 border-b border-white border-opacity-20 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white">
        <div className="flex items-start gap-3 flex-1">
          <div className="w-10 h-10 bg-purple-100 bg-opacity-40 backdrop-blur-md rounded-lg flex items-center justify-center flex-shrink-0 mt-1 border border-purple-200 border-opacity-50">
            <span className="text-purple-600 font-bold text-lg">🏥</span>
          </div>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              Hospital Patient Queue Management
            </h1>
            <p className="text-xs sm:text-sm text-gray-700">
              Smart priority-based patient management system
            </p>
            <div className="text-xs text-gray-600 mt-1">
              <span>{currentDate}</span>
              {currentTime && <span> • {currentTime} IST</span>}
            </div>
          </div>
        </div>

        <PatientSearch patients={patients} onSelectPatient={onPatientSelect} />

        <div className="flex">
          <div className="text-center bg-blue-50 bg-opacity-20 backdrop-blur-md px-3 sm:px-4 py-2 rounded-l-lg border border-blue-200 border-opacity-30">
            <p className="text-xs text-gray-700">Queue Status</p>
            <p className="text-2xl sm:text-3xl font-bold text-blue-600">{queueCount}</p>
          </div>
          <div className="text-center bg-green-50 bg-opacity-20 backdrop-blur-md px-3 sm:px-4 py-2 rounded-r-lg border border-green-200 border-opacity-30">
            <p className="text-xs text-gray-700">Treated</p>
            <p className="text-2xl sm:text-3xl font-bold text-green-600">{treatedCount}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
