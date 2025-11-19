import { RequestHandler } from "express";
import { Patient, QueueResponse, PatientResponse } from "@shared/api";
import { generatePatientId } from "../utils/idGenerator";
import * as fs from "fs";
import * as path from "path";

interface Visit {
  patientId: string;
  department: string;
  condition: string;
  severity: string;
  status: string;
  timestamp: number;
}

interface PatientHistoryResponse {
  patient: Patient;
  history: Visit[];
}

// Data persistence
const DATA_DIR = path.join(process.cwd(), "data");
const PATIENTS_FILE = path.join(DATA_DIR, "patients.json");
const VISITS_FILE = path.join(DATA_DIR, "visits.json");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadPatients(): Patient[] {
  ensureDataDir();
  if (fs.existsSync(PATIENTS_FILE)) {
    try {
      const data = fs.readFileSync(PATIENTS_FILE, "utf-8");
      const patients = JSON.parse(data);

      // Deduplicate by ID, keeping the latest record
      const patientMap = new Map<string, Patient>();
      for (const patient of patients) {
        const existing = patientMap.get(patient.id);
        if (!existing || patient.timestamp > existing.timestamp) {
          patientMap.set(patient.id, patient);
        }
      }

      return Array.from(patientMap.values());
    } catch (error) {
      console.error("Error loading patients:", error);
      return [];
    }
  }
  return [];
}

function savePatients(patients: Patient[]) {
  ensureDataDir();

  // Deduplicate by ID, keeping the latest record
  const patientMap = new Map<string, Patient>();
  for (const patient of patients) {
    const existing = patientMap.get(patient.id);
    if (!existing || patient.timestamp > existing.timestamp) {
      patientMap.set(patient.id, patient);
    }
  }

  fs.writeFileSync(PATIENTS_FILE, JSON.stringify(Array.from(patientMap.values()), null, 2));
}

function loadVisits(): Visit[] {
  ensureDataDir();
  if (fs.existsSync(VISITS_FILE)) {
    try {
      const data = fs.readFileSync(VISITS_FILE, "utf-8");
      return JSON.parse(data);
    } catch (error) {
      console.error("Error loading visits:", error);
      return [];
    }
  }
  return [];
}

function saveVisits(visits: Visit[]) {
  ensureDataDir();
  fs.writeFileSync(VISITS_FILE, JSON.stringify(visits, null, 2));
}

function addVisit(patientId: string, patient: Patient) {
  const visits = loadVisits();
  const visit: Visit = {
    patientId,
    department: patient.department,
    condition: patient.condition,
    severity: patient.severity,
    status: patient.status,
    timestamp: patient.timestamp,
  };
  visits.push(visit);
  saveVisits(visits);
}

// Helper function to reload patients from disk
function reloadPatients() {
  patients = loadPatients();
}

// In-memory storage for this demo (with persistence)
let patients: Patient[] = loadPatients();

export const getQueue: RequestHandler = (_req, res) => {
  const response: QueueResponse = {
    patients,
    stats: {
      waiting: patients.filter((p) => p.status === "waiting").length,
      treated: patients.filter((p) => p.status === "treated").length,
    },
  };
  res.json(response);
};

export const addPatient: RequestHandler = (req, res) => {
  try {
    const { name, age, severity, department, condition } = req.body;

    if (!name || !age || !severity || !department || !condition) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const patientId = generatePatientId();
    const queueEntryId = `${patientId}-${Date.now()}`;

    const newPatient: Patient = {
      id: patientId,
      queueEntryId: queueEntryId,
      name,
      age: parseInt(age),
      severity,
      department,
      condition,
      status: "waiting",
      timestamp: Date.now(),
    };

    patients.push(newPatient);
    savePatients(patients);
    reloadPatients();
    addVisit(newPatient.id, newPatient);

    const response: PatientResponse = {
      patient: newPatient,
    };

    res.status(201).json(response);
  } catch (error) {
    res.status(500).json({ error: "Failed to add patient" });
  }
};

export const updatePatientStatus: RequestHandler = (req, res) => {
  try {
    const { patientId } = req.params;
    const { status } = req.body;
    const decodedPatientId = decodeURIComponent(patientId);

    console.log(`Updating patient: ${decodedPatientId}`);
    console.log(`Available patients: ${patients.map((p) => p.id).join(", ")}`);

    const patient = patients.find((p) => p.id === decodedPatientId);
    if (!patient) {
      return res.status(404).json({ error: `Patient not found: ${decodedPatientId}` });
    }

    patient.status = status;
    savePatients(patients);
    reloadPatients();
    addVisit(patient.id, patient);

    res.json({ patient });
  } catch (error) {
    console.error("Error updating patient:", error);
    res.status(500).json({ error: "Failed to update patient" });
  }
};

export const getPatient: RequestHandler = (req, res) => {
  try {
    const { patientId } = req.params;
    const decodedPatientId = decodeURIComponent(patientId);
    const patient = patients.find((p) => p.id === decodedPatientId);

    if (!patient) {
      return res.status(404).json({ error: `Patient not found: ${decodedPatientId}` });
    }

    res.json({ patient });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch patient" });
  }
};

export const getPatientHistory: RequestHandler = (req, res) => {
  try {
    const { patientId } = req.params;
    const decodedPatientId = decodeURIComponent(patientId);
    const patient = patients.find((p) => p.id === decodedPatientId);

    if (!patient) {
      return res.status(404).json({ error: `Patient not found: ${decodedPatientId}` });
    }

    const visits = loadVisits();
    const history = visits.filter((v) => v.patientId === decodedPatientId);

    const response: PatientHistoryResponse = {
      patient,
      history,
    };

    res.json(response);
  } catch (error) {
    console.error("Error fetching patient history:", error);
    res.status(500).json({ error: "Failed to fetch patient history" });
  }
};

export const addVisitToPatient: RequestHandler = (req, res) => {
  try {
    const { patientId } = req.params;
    const { severity, department, condition } = req.body;
    const decodedPatientId = decodeURIComponent(patientId);

    if (!severity || !department || !condition) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const timestamp = Date.now();

    // Find existing patient
    let patient = patients.find((p) => p.id === decodedPatientId);

    if (!patient) {
      return res.status(404).json({ error: `Patient not found: ${decodedPatientId}` });
    }

    // Update patient with new visit info
    patient.severity = severity;
    patient.department = department;
    patient.condition = condition;
    patient.status = "waiting";
    patient.timestamp = timestamp;

    savePatients(patients);
    reloadPatients();

    // Add visit record to history
    const visit: Visit = {
      patientId: decodedPatientId,
      department,
      condition,
      severity,
      status: "waiting",
      timestamp,
    };

    const visits = loadVisits();
    visits.push(visit);
    saveVisits(visits);

    res.json({ message: "Visit record added and patient added to queue", patient });
  } catch (error) {
    console.error("Error adding visit:", error);
    res.status(500).json({ error: "Failed to add visit record" });
  }
};

export const deletePatient: RequestHandler = (req, res) => {
  try {
    const { patientId } = req.params;
    const decodedPatientId = decodeURIComponent(patientId);

    const patientIndex = patients.findIndex((p) => p.id === decodedPatientId);
    if (patientIndex === -1) {
      return res.status(404).json({ error: `Patient not found: ${decodedPatientId}` });
    }

    const deletedPatient = patients.splice(patientIndex, 1)[0];
    savePatients(patients);
    reloadPatients();

    res.json({ message: "Patient deleted successfully", patient: deletedPatient });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete patient" });
  }
};
