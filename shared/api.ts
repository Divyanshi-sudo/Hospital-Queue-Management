
export interface Patient {
  id: string;
  queueEntryId: string;
  name: string;
  age: number;
  severity: "1-Low" | "2-Moderate" | "3-High" | "4-Critical" | "5-Moderate";
  department: string;
  condition: string;
  status: "waiting" | "treated";
  timestamp: number;
}

export interface Visit {
  patientId: string;
  department: string;
  condition: string;
  severity: string;
  status: string;
  timestamp: number;
}

export interface QueueStats {
  waiting: number;
  treated: number;
}

export interface AddPatientRequest {
  name: string;
  age: number;
  severity: string;
  department: string;
  condition: string;
}

export interface PatientResponse {
  patient: Patient;
}

export interface PatientHistoryResponse {
  patient: Patient;
  history: Visit[];
}

export interface QueueResponse {
  patients: Patient[];
  stats: QueueStats;
}
