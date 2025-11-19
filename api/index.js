const serverless = require("serverless-http");
const express = require("express");
const cors = require("cors");

// In-memory storage (no persistence in serverless environment)
let patients = [];
let visits = [];

function generatePatientId() {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `P${timestamp}${random}`;
}

function addVisit(patientId, patient) {
  const visit = {
    patientId,
    department: patient.department,
    condition: patient.condition,
    severity: patient.severity,
    status: patient.status,
    timestamp: patient.timestamp,
  };
  visits.push(visit);
}

// Create Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes
app.get("/", (_req, res) => {
  res.json({ 
    message: "Hospital Queue Management API",
    endpoints: [
      "GET /api/ping",
      "GET /api/demo", 
      "GET /api/queue",
      "POST /api/patients",
      "GET /api/patients/:id",
      "PUT /api/patients/:id",
      "DELETE /api/patients/:id",
      "GET /api/patients/:id/history",
      "POST /api/patients/:id/visit"
    ]
  });
});

app.get("/api/ping", (_req, res) => {
  const ping = process.env.PING_MESSAGE ?? "ping";
  res.json({ message: ping });
});

app.get("/api/demo", (_req, res) => {
  res.json({
    message: "Hello from the demo endpoint!",
    timestamp: new Date().toISOString(),
  });
});

// Hospital Queue Management API routes
app.get("/api/queue", (_req, res) => {
  const response = {
    patients,
    stats: {
      waiting: patients.filter((p) => p.status === "waiting").length,
      treated: patients.filter((p) => p.status === "treated").length,
    },
  };
  res.json(response);
});

app.post("/api/patients", (req, res) => {
  try {
    console.log("POST /api/patients called");
    console.log("Request body:", JSON.stringify(req.body));
    
    const { name, age, severity, department, condition } = req.body;

    if (!name || !age || !severity || !department || !condition) {
      console.log("Missing fields:", { name, age, severity, department, condition });
      return res.status(400).json({ error: "Missing required fields" });
    }

    const patientId = generatePatientId();
    const queueEntryId = `${patientId}-${Date.now()}`;

    const newPatient = {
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
    addVisit(newPatient.id, newPatient);

    const response = {
      patient: newPatient,
    };

    console.log("Patient added successfully:", patientId);
    res.status(201).json(response);
  } catch (error) {
    console.error("Error in POST /api/patients:", error);
    console.error("Error stack:", error.stack);
    res.status(500).json({ error: "Failed to add patient", details: error.message });
  }
});

app.put("/api/patients/:patientId", (req, res) => {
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
    addVisit(patient.id, patient);

    res.json({ patient });
  } catch (error) {
    console.error("Error updating patient:", error);
    res.status(500).json({ error: "Failed to update patient" });
  }
});

app.get("/api/patients/:patientId", (req, res) => {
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
});

app.get("/api/patients/:patientId/history", (req, res) => {
  try {
    const { patientId } = req.params;
    const decodedPatientId = decodeURIComponent(patientId);
    const patient = patients.find((p) => p.id === decodedPatientId);

    if (!patient) {
      return res.status(404).json({ error: `Patient not found: ${decodedPatientId}` });
    }

    const history = visits.filter((v) => v.patientId === decodedPatientId);

    const response = {
      patient,
      history,
    };

    res.json(response);
  } catch (error) {
    console.error("Error fetching patient history:", error);
    res.status(500).json({ error: "Failed to fetch patient history" });
  }
});

app.post("/api/patients/:patientId/visit", (req, res) => {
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

    // Add visit record to history
    const visit = {
      patientId: decodedPatientId,
      department,
      condition,
      severity,
      status: "waiting",
      timestamp,
    };

    visits.push(visit);

    res.json({ message: "Visit record added and patient added to queue", patient });
  } catch (error) {
    console.error("Error adding visit:", error);
    res.status(500).json({ error: "Failed to add visit record" });
  }
});

app.delete("/api/patients/:patientId", (req, res) => {
  try {
    const { patientId } = req.params;
    const decodedPatientId = decodeURIComponent(patientId);

    const patientIndex = patients.findIndex((p) => p.id === decodedPatientId);
    if (patientIndex === -1) {
      return res.status(404).json({ error: `Patient not found: ${decodedPatientId}` });
    }

    const deletedPatient = patients.splice(patientIndex, 1)[0];

    res.json({ message: "Patient deleted successfully", patient: deletedPatient });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete patient" });
  }
});

// Export the serverless handler for Vercel
module.exports = serverless(app);
