import { apiClient } from "../../shared/api/client";
import type {
  BookingResponse,
  CreateBookingRequest,
  Page,
  RoomResponse,
} from "./types";

export function getBookings(
  page: number,
  size: number,
): Promise<Page<BookingResponse>> {
  return apiClient<Page<BookingResponse>>(
    `/bookings?page=${page}&size=${size}`,
  );
}
export function createBooking(
  request: CreateBookingRequest,
): Promise<BookingResponse> {
  return apiClient<BookingResponse>("/bookings", {
    method: "POST",
    body: JSON.stringify(request),
  });
}
export function cancelBooking(id: number): Promise<BookingResponse> {
  return apiClient<BookingResponse>(`/bookings/${id}/cancel`, {
    method: "POST",
  });
}

export function getRooms(): Promise<RoomResponse[]> {
  return apiClient<RoomResponse[]>("/rooms");
}

export function getRoomBookings(
  roomId: number,
  from: Date,
  to: Date,
): Promise<BookingResponse[]> {
  const startDate = from.toISOString();
  const endDate = to.toISOString();
  return apiClient<BookingResponse[]>(
    `/rooms/${roomId}/bookings?from=${startDate}&to=${endDate}`,
  );
}
