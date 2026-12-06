import { migratePatients } from "./services/migration.service.js";
import express, { type Request, type Response } from "express";
import cors from "cors";
import multer from "multer";
import csv from "csv-parser";
import { Readable } from "node:stream";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

app.get("/api/health", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Healthcare migration API is running",
  });
});


app.post(
    "/api/patients/upload",
    upload.single("file"),
    async (req: Request, res: Response) => {
      try {
        if (!req.file) {
          return res.status(400).json({
            success: false,
            message: "Please upload a CSV file",
          });
        }
  
        console.log("Starting patient migration...");
  
        const result = await migratePatients(req.file.buffer);
  
        return res.status(200).json({
          success: true,
          message: "Patient migration completed",
          data: result,
        });
  
      } catch (error) {
        console.error("PATIENT MIGRATION ERROR:", error);
  
        res.status(500).json({
            success: false,
            message: "Patient migration failed",
            error: error instanceof Error ? error.message : String(error),
          });
      }
    }
  );
  

app.listen(PORT, () => {
  console.log(`Healthcare API running at http://localhost:${PORT}`);
});
