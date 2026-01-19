type ApiError = {
  error: {
    code: string;
    message: string;
    details?: any;
  };
};

export async function apiFetch<T>(
  input: RequestInfo,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(input, {
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    ...init,
  });

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    throw (
      (json as ApiError) || {
        error: { code: "UNKNOWN_ERROR", message: "Erreur inconnue" },
      }
    );
  }

  return json as T;
}
