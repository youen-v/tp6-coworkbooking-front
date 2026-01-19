import { apiFetch } from "./httpClient";

export async function createReservation(payload: any) {
  return apiFetch<{ data: any }>("/api/v1/reservations", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
