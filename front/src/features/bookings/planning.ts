import type { BookingResponse } from "./types";
export const OPENING_HOUR = 8;
export const CLOSING_HOUR = 19;
export const HOUR_HEIGHT_PX = 48;
export const WORKING_DAYS = 5
const PX_PER_MINUTE = HOUR_HEIGHT_PX / 60
const MS_PER_MINUTE = 60000

export function bookingPosition(booking: BookingResponse) {
  const start = new Date(booking.startAt);
  const minutesFromOpening = (start.getHours() - OPENING_HOUR) * 60 + start.getMinutes();
  const dayIndex = start.getDay() - 1;
  const top = minutesFromOpening * (PX_PER_MINUTE);
  const end = new Date(booking.endAt);
  const durationMinutes = (end.getTime() - start.getTime()) / MS_PER_MINUTE;
  const height = durationMinutes * (PX_PER_MINUTE);
  return { dayIndex, top, height };
}
