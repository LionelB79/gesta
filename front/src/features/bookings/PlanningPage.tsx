import { Fragment, useEffect, useState } from "react";
import { addDays, formatDay, formatTime, startOfWeek } from "./dates";
import { getRoomBookings, getRooms } from "./api";
import type { BookingResponse, RoomResponse } from "./types";
import { ApiError } from "../../shared/api/client";
import {
  bookingPosition,
  CLOSING_HOUR,
  OPENING_HOUR,
  WORKING_DAYS,
} from "./planning";
import styles from "./PlanningPage.module.css";

export const PlanningPage = () => {
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [roomId, setRoomId] = useState<number | null>(null);
  const [rooms, setRooms] = useState<RoomResponse[]>([]);
  const [error, setError] = useState("");
  const [bookings, setBookings] = useState<BookingResponse[]>([]);

  const days = Array.from({ length: WORKING_DAYS }, (_, i) =>
    addDays(weekStart, i),
  );
  const hours = Array.from(
    { length: CLOSING_HOUR - OPENING_HOUR },
    (_, i) => OPENING_HOUR + i,
  );

  useEffect(() => {
    let ignore = false;
    const loadRooms = async () => {
      try {
        const data = await getRooms();
        if (ignore) return;

        setRooms(data);
        if (data.length) {
          setRoomId(data[0].id);
        }
      } catch (e) {
        if (ignore) return;
        if (e instanceof ApiError) {
          setError(e.response.message);
        } else {
          setError("Serveur injoignable, réessayez plus tard.");
        }
      }
    };
    loadRooms();
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (roomId === null) return;
    let ignore = false;

    const loadBookings = async () => {
      try {
        const data = await getRoomBookings(
          roomId,
          weekStart,
          addDays(weekStart, WORKING_DAYS),
        );
        if (ignore) return;

        setBookings(data);
        setError("");
      } catch (e) {
        if (ignore) return;
        if (e instanceof ApiError) {
          setError(e.response.message);
        } else {
          setError("Serveur injoignable, réessayez plus tard.");
        }
      }
    };
    loadBookings();
    return () => {
      ignore = true;
    };
  }, [roomId, weekStart]);

  return (
    <div className={styles.page}>
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.toolbar}>
        <div className={styles.room}>
          <label htmlFor="room">Salle :</label>
          <select
            id="room"
            value={roomId ?? ""}
            onChange={(e) => setRoomId(Number(e.target.value))}
          >
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.name} ({room.capacity} places)
              </option>
            ))}
          </select>
        </div>

        <div className={styles.nav}>
          <button
            className={styles.arrow}
            onClick={() => setWeekStart(addDays(weekStart, -7))}
            aria-label="Semaine précédente"
          >
            ‹
          </button>
          <button onClick={() => setWeekStart(startOfWeek(new Date()))}>
            Aujourd'hui
          </button>
          <button
            className={styles.arrow}
            onClick={() => setWeekStart(addDays(weekStart, 7))}
            aria-label="Semaine suivante"
          >
            ›
          </button>
          <span className={styles.weekTitle}>
            Semaine du {formatDay(days[0])} au{" "}
            {formatDay(days[days.length - 1])}
          </span>
        </div>
      </div>
      <div
        className={styles.grid}
        style={{
          gridTemplateColumns: `60px repeat(${WORKING_DAYS}, 1fr)`,
        }}
      >
        <div className={styles.corner} />
        {days.map((day) => (
          <div key={day.toISOString()} className={styles.dayHeader}>
            {formatDay(day)}
          </div>
        ))}
        {hours.map((hour, hourIndex) => (
          <Fragment key={hour}>
            <div
              className={styles.hourLabel}
              style={{ gridRow: hourIndex + 2, gridColumn: 1 }}
            >
              {hour} h
            </div>
            {days.map((day, dayIndex) => (
              <div
                key={day.toISOString()}
                className={styles.cell}
                style={{ gridRow: hourIndex + 2, gridColumn: dayIndex + 2 }}
              />
            ))}
          </Fragment>
        ))}
        {days.map((day, index) => (
          <div
            className={styles.dayLayer}
            key={day.toISOString()}
            style={{
              gridColumn: index + 2,
              gridRow: `2 / span ${hours.length}`,
            }}
          >
            {bookings
              .filter((booking) => bookingPosition(booking).dayIndex === index)
              .map((booking) => {
                const { top, height } = bookingPosition(booking);
                return (
                  <div
                    className={styles.booking}
                    key={booking.id}
                    style={{
                      top,
                      height,
                    }}
                  >
                    {formatTime(new Date(booking.startAt))} -{" "}
                    {formatTime(new Date(booking.endAt))} · {booking.user}
                  </div>
                );
              })}
          </div>
        ))}
      </div>
    </div>
  );
};
