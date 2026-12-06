
type PatientRecord = Record<string, string | null>;

const readDateParts = (
  input: string,
  separator: string,
  order: "ymd" | "mdy" | "dmy"
): [number, number, number] | null => {
  const [first, second, third] = input.split(separator).map(Number);
  if (first === undefined || second === undefined || third === undefined) {
    return null;
  }

  if (order === "ymd") return [first, second, third];
  if (order === "mdy") return [third, first, second];
  return [third, second, first];
};

const normalizeDate = (value: string): string | null => {
  if (!value?.trim()) return null;

  const input = value.trim();
  let parts: [number, number, number] | null = null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(input)) {
    parts = readDateParts(input, "-", "ymd");
  } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(input)) {
    parts = readDateParts(input, "/", "mdy");
  } else if (/^\d{2}-\d{2}-\d{4}$/.test(input)) {
    parts = readDateParts(input, "-", "dmy");
  }

  if (!parts) return null;

  const [year, month, day] = parts;

  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date.toISOString().slice(0, 10);
};

const normalizeCurrency = (value: string | null): string | null => {
  if (!value?.trim()) return null;

  const cleaned = value.replace(/[$,₹€£\s]/g, "");

  const amount = Number(cleaned);

  return Number.isFinite(amount) ? String(amount) : null;
};

export const normalizePatient = (
  patient: Record<string, string>
): PatientRecord => {
  const normalized: PatientRecord = {};

  for (const [key, value] of Object.entries(patient)) {
    normalized[key] = value?.trim() || null;
  }

  normalized.email = patient.email?.trim() || null;
  normalized.phone = patient.phone?.trim() || null;

  const dobKey = "date_of_birth" in patient
    ? "date_of_birth"
    : "dob";

  const dobValue = patient[dobKey];
  if (dobValue !== undefined) {
    normalized[dobKey] = normalizeDate(dobValue);
  }

  if ("account_balance" in patient) {
    normalized.account_balance = normalizeCurrency(
      patient.account_balance
    );
  }

  return normalized;
};

export const normalizePatients = (
  patients: Record<string, string>[]
): PatientRecord[] => {
  return patients.map(normalizePatient);
};
