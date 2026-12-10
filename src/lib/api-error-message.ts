import axios from "axios";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data;
    if (typeof data === "string" && data.trim()) return data;
    if (isRecord(data)) {
      for (const key of ["message", "errorMessage", "detail"]) {
        const message = data[key];
        if (typeof message === "string" && message.trim()) {
          return message;
        }
      }

      const validationErrors = data.errors;
      if (isRecord(validationErrors)) {
        const messages = Object.values(validationErrors)
          .flatMap((value) =>
            typeof value === "string"
              ? [value]
              : Array.isArray(value)
                ? value.filter((item): item is string => typeof item === "string")
                : []
          )
          .filter(Boolean);

        if (messages.length > 0) return messages.join(" ");
      }
    }
  }
  return fallback;
}
