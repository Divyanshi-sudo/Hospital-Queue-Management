import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import {
  getQueue,
  addPatient,
  updatePatientStatus,
  getPatient,
  getPatientHistory,
  addVisitToPatient,
  deletePatient,
} from "./routes/queue";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // Hospital Queue Management API routes
  app.get("/api/queue", getQueue);
  app.post("/api/patients", addPatient);
  app.post("/api/patients/:patientId/visit", addVisitToPatient);
  app.put("/api/patients/:patientId", updatePatientStatus);
  app.get("/api/patients/:patientId/history", getPatientHistory);
  app.get("/api/patients/:patientId", getPatient);
  app.delete("/api/patients/:patientId", deletePatient);

  return app;
}
