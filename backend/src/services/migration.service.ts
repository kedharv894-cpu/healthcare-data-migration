
import { parseCsv } from "./csv.services.js";
import { normalizePatients } from "./normalize.service.js";
import { deduplicatePatients } from "./deduplicate.service.js";
import { sendPatientsInBatches } from "./api.service.js";

export const migratePatients = async (fileBuffer: Buffer) => {
  // Step 1: Parse CSV
  const parsedPatients = await parseCsv(fileBuffer);

  console.log(`CSV records: ${parsedPatients.length}`);

  // Step 2: Normalize patient records
  const normalizedPatients = normalizePatients(parsedPatients);

  console.log(`Normalized records: ${normalizedPatients.length}`);

  // Step 3: Remove duplicate patients
  const uniquePatients = deduplicatePatients(normalizedPatients);

  console.log(`Unique records: ${uniquePatients.length}`);

  // Step 4: External API or local-only mode
  const externalApiEnabled =
    process.env.ENABLE_EXTERNAL_API === "true";

  let successfulBatches = 0;

  if (externalApiEnabled) {
    const apiResults = await sendPatientsInBatches(uniquePatients);
    successfulBatches = apiResults.length;
  } else {
    console.log("External API disabled. Running in local-only mode.");
  }

  return {
    totalRecords: parsedPatients.length,
    normalizedRecords: normalizedPatients.length,
    uniqueRecords: uniquePatients.length,
    duplicateRecords: parsedPatients.length - uniquePatients.length,
    successfulBatches,
    externalApiEnabled,
  };
};
