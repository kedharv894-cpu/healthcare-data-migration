import { saveFailedRecords } from "./failedRecords.service.js";
import axios from "axios";
import dotenv from "dotenv";
import rateLimiter from "./rateLimiter.js";
import { createBatches } from "./batch.service.js";

dotenv.config();

const API_URL = process.env.HEALTHCARE_API_URL;
const API_TOKEN = process.env.HEALTHCARE_API_TOKEN;

const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const sendBatch = async (
  patients: Record<string, unknown>[]
) => {
  const maxRetries = 5;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await rateLimiter.schedule(async () => {
        const response = await axios.post(
          `${API_URL}/patients`,
          patients,
          {
            headers: {
              Authorization: `Bearer ${API_TOKEN}`,
              "Content-Type": "application/json",
            },
            timeout: 15000,
          }
        );

        return response.data;
      });
    } catch (error) {
      if (!axios.isAxiosError(error)) {
        throw error;
      }

      const status = error.response?.status;
      const shouldRetry =
        status === 429 || (status !== undefined && status >= 500);

      if (!shouldRetry || attempt === maxRetries) {
        throw error;
      }

      const delay = 1000 * Math.pow(2, attempt);

      console.log(
        `Retrying batch. Attempt ${attempt + 1}, waiting ${delay}ms`
      );

      await sleep(delay);
    }
  }

  throw new Error("Maximum retry attempts exceeded");
};

export const sendPatientsInBatches = async (
    patients: Record<string, unknown>[]
  ) => {
    const batches = createBatches(patients, 100);
    const results = [];
  
    for (const [index, batch] of batches.entries()) {
      console.log(
        `Sending batch ${index + 1}/${batches.length}, records: ${batch.length}`
      );
  
      try {
        const result = await sendBatch(batch);
        results.push(result);
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 400) {
          await saveFailedRecords(
            batch,
            400,
            error.message
          );
  
          console.log("400 error handled. Continuing to next batch.");
          continue;
        }
  
        throw error;
      }
    }
  
    return results;
  };