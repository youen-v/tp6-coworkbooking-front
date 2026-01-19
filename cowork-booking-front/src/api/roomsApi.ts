import { apiFetch } from "./httpClient";

export type RoomListItem = {
  id: string;
  name: string;
  capacity: number;
  pricePerHour: number;
  location: string;
  thumbnailUrl: string;
};

export type RoomDetail = RoomListItem & {
  description: string;
  equipments: string[];
  images: string[];
};

export type AvailabilityResponse = {
  data: {
    date: string;
    slots: { start: string; end: string; isAvailable: boolean }[];
  };
};

export async function getRooms() {
  return apiFetch<{ data: RoomListItem[] }>("/api/v1/rooms");
}

export async function getRoom(id: string) {
  return apiFetch<{ data: RoomDetail }>(`/api/v1/rooms/${id}`);
}

export async function getAvailability(id: string, date: string) {
  return apiFetch<AvailabilityResponse>(
    `/api/v1/rooms/${id}/availability?date=${date}`,
  );
}
