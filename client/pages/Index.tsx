import { useState, useEffect } from "react";
import { Patient, AddPatientRequest, QueueResponse } from "@shared/api";
import Header from "@/components/Header";
import PatientTypeSelector from "@/components/PatientTypeSelector";
import AddPatientForm from "@/components/AddPatientForm";
import ExistingPatientForm from "@/components/ExistingPatientForm";
import NextPatientBanner from "@/components/NextPatientBanner";
import CurrentQueue from "@/components/CurrentQueue";
import TreatedPatients from "@/components/TreatedPatients";
import InfoSections from "@/components/InfoSections";
import Footer from "@/components/Footer";
import PatientHistory from "@/components/PatientHistory";
import { API_URL } from "@/config/api";

export default function Index() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [patientType, setPatientType] = useState<"new" | "existing">("new");

  useEffect(() => {
    fetchQueue();
  }, []);

  const fetchQueue = async () => {
    try {
      const url = `${API_URL}/api/queue`;
      console.log(`[Fetch] GET ${url}`);

      const response = await fetch(url);
      if (response.ok) {
        const data: QueueResponse = await response.json();
        setPatients(data.patients || []);
        console.log(`[Fetch] Success: ${data.patients?.length || 0} patients loaded`);
      } else {
        console.error(`[Fetch] API Error: ${response.status} ${response.statusText}`);
        const text = await response.text();
        console.error("[Fetch] Response:", text.substring(0, 500));
        setPatients([]);
      }
    } catch (error) {
      console.error("[Fetch] Error fetching queue:", error);
      console.error("[Fetch] API_URL:", API_URL || "(using relative URLs)");
      console.error("[Fetch] Make sure the backend server is running");
      setPatients([]);
    }
  };

  const handleAddPatient = async (patient: AddPatientRequest) => {
    setIsLoading(true);
    try {
      const url = `${API_URL}/api/patients`;
      console.log(`[Fetch] POST ${url}`);

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patient),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.patient) {
          console.log(`[Fetch] Patient added: ${data.patient.id}`);
          await fetchQueue();
        }
      } else {
        console.error(`[Fetch] Failed to add patient: ${response.status}`);
      }
    } catch (error) {
      console.error("[Fetch] Error adding patient:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleServePatient = async (patientId: string) => {
    setIsLoading(true);
    try {
      const encodedId = encodeURIComponent(patientId);
      const url = `${API_URL}/api/patients/${encodedId}`;
      console.log(`[Fetch] PUT ${url}`);

      const response = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "treated" }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.patient) {
          console.log(`[Fetch] Patient served: ${patientId}`);
          await fetchQueue();
        }
      } else {
        console.error(`[Fetch] Failed to serve patient: ${response.status}`);
      }
    } catch (error) {
      console.error("[Fetch] Error serving patient:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleServeNext = async () => {
    const nextPatient = getNextPatient();
    if (nextPatient) {
      await handleServePatient(nextPatient.id);
    }
  };

  const handleClearQueue = () => {
    const waitingPatients = patients.filter((p) => p.status === "waiting");
    waitingPatients.forEach((p) => {
      handleServePatient(p.id);
    });
  };

  const handleDeletePatient = async (patientId: string) => {
    setIsLoading(true);
    try {
      const encodedId = encodeURIComponent(patientId);
      const url = `${API_URL}/api/patients/${encodedId}`;
      console.log(`[Fetch] DELETE ${url}`);

      const response = await fetch(url, {
        method: "DELETE",
      });

      if (response.ok) {
        console.log(`[Fetch] Patient deleted: ${patientId}`);
        await fetchQueue();
      } else {
        console.error(`[Fetch] Failed to delete patient: ${response.status}`);
      }
    } catch (error) {
      console.error("[Fetch] Error deleting patient:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const sortPatientsByPriority = (patientList: Patient[]): Patient[] => {
    return patientList.sort((a, b) => {
      // Priority 1: Emergency department patients come first
      const aIsEmergency = a.department === "Emergency" ? 0 : 1;
      const bIsEmergency = b.department === "Emergency" ? 0 : 1;

      if (aIsEmergency !== bIsEmergency) {
        return aIsEmergency - bIsEmergency;
      }

      // Priority 2: Within same department, sort by severity (descending)
      const severityA = parseInt(a.severity);
      const severityB = parseInt(b.severity);
      if (severityB !== severityA) {
        return severityB - severityA;
      }

      // Priority 3: Within same severity, sort by timestamp (ascending - oldest first)
      return a.timestamp - b.timestamp;
    });
  };

  const getNextPatient = (): Patient | null => {
    const waiting = patients.filter((p) => p.status === "waiting");
    if (waiting.length === 0) return null;

    return sortPatientsByPriority(waiting)[0];
  };

  const waitingCount = patients.filter((p) => p.status === "waiting").length;
  const treatedCount = patients.filter((p) => p.status === "treated").length;
  const nextPatient = getNextPatient();

  return (
    <div className="min-h-screen bg-blue-50">
      <Header
        queueCount={waitingCount}
        treatedCount={treatedCount}
        patients={patients}
        onPatientSelect={setSelectedPatient}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {nextPatient && (
          <NextPatientBanner
            nextPatient={nextPatient}
            onServeNext={handleServeNext}
            isLoading={isLoading}
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-4">
            <PatientTypeSelector
              patientType={patientType}
              onTypeChange={setPatientType}
            />
            {patientType === "new" ? (
              <AddPatientForm onAddPatient={handleAddPatient} isLoading={isLoading} />
            ) : (
              <ExistingPatientForm
                isLoading={isLoading}
                onAddVisit={fetchQueue}
              />
            )}
          </div>

          <div className="lg:col-span-2 space-y-8">
            <CurrentQueue
              patients={sortPatientsByPriority(patients)}
              onServePatient={handleServePatient}
              onClearQueue={handleClearQueue}
              isLoading={isLoading}
            />
            <TreatedPatients
              patients={patients}
              onDeletePatient={handleDeletePatient}
              isLoading={isLoading}
            />
          </div>
        </div>

        <div className="mt-12">
          <InfoSections />
        </div>
      </main>

      <Footer />

      {selectedPatient && (
        <PatientHistory
          patient={selectedPatient}
          onClose={() => setSelectedPatient(null)}
        />
      )}
    </div>
  );
}
