
type PatientRecord = Record<string, string | null>;

export const deduplicatePatients = (
  patients: PatientRecord[]
): PatientRecord[] => {
  const patientMap = new Map<string, PatientRecord>();

  for (const patient of patients) {
    const patientId = patient.patient_id?.trim();

    if (!patientId) {
      console.warn("Skipping patient with missing patient_id");
      continue;
    }

    const existingPatient = patientMap.get(patientId);

    if (!existingPatient) {
      patientMap.set(patientId, patient);
      continue;
    }

    const existingDate = Date.parse(
      existingPatient.last_modified ?? ""
    );

    const currentDate = Date.parse(
      patient.last_modified ?? ""
    );

    if (
      Number.isFinite(currentDate) &&
      (!Number.isFinite(existingDate) || currentDate > existingDate)
    ) {
      patientMap.set(patientId, patient);
    }
  }

  return Array.from(patientMap.values());
};
