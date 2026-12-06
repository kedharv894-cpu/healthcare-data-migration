
import fs from "node:fs/promises";
import path from "node:path";

interface FailedRecord {
  patient: Record<string, unknown>;
  status: number;
  error: string;
  failedAt: string;
}

const FAILED_RECORDS_FILE = path.resolve(
  process.env.FAILED_RECORDS_FILE || "logs/failed_records.json"
);

export const saveFailedRecords = async (
  patients: Record<string, unknown>[],
  status: number,
  error: string
): Promise<void> => {
  try {
    // Create the directory if it does not exist
    await fs.mkdir(path.dirname(FAILED_RECORDS_FILE), {
      recursive: true,
    });

    let existingRecords: FailedRecord[] = [];

    // Read existing failed records
    try {
      const fileContent = await fs.readFile(
        FAILED_RECORDS_FILE,
        "utf-8"
      );

      existingRecords = JSON.parse(fileContent);

      if (!Array.isArray(existingRecords)) {
        existingRecords = [];
      }
    } catch (readError) {
      const errorCode = (readError as NodeJS.ErrnoException).code;

      if (errorCode !== "ENOENT") {
        throw readError;
      }
    }

    // Add new failed records
    const newFailedRecords: FailedRecord[] = patients.map(
      (patient) => ({
        patient,
        status,
        error,
        failedAt: new Date().toISOString(),
      })
    );

    const updatedRecords = [
      ...existingRecords,
      ...newFailedRecords,
    ];

    // Save all failed records
    await fs.writeFile(
      FAILED_RECORDS_FILE,
      JSON.stringify(updatedRecords, null, 2),
      "utf-8"
    );

    console.log(
      `${newFailedRecords.length} failed records saved to ${FAILED_RECORDS_FILE}`
    );
  } catch (error) {
    console.error("Failed to save failed records:", error);
    throw error;
  }
};
