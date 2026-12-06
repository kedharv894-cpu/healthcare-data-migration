
import csv from "csv-parser";
import { Readable } from "node:stream";

export const parseCsv = (
  buffer: Buffer
): Promise<Record<string, string>[]> => {
  return new Promise((resolve, reject) => {
    const patients: Record<string, string>[] = [];

    Readable.from([buffer])
    .pipe(
        csv({
          mapHeaders: ({ header }) =>
            header.replace(/^\uFEFF/, "").trim(),
        })
      )
      .on("data", (row: Record<string, string>) => {
        patients.push(row);
      })
      .on("end", () => resolve(patients))
      .on("error", reject);
  });
};
