import { Fragment, useEffect, useState } from "react";
import { addDays, formatDay, startOfWeek } from "./dates";
import { getRooms } from "./api";
import type { RoomResponse } from "./types";
import { ApiError } from "../../shared/api/client";

const START_HOUR = 8;
const END_HOUR = 19;
const HOUR_HEIGHT = 48;

export const PlanningPage = () => {
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [roomId, setRoomId] = useState<number | null>(null);
  const [rooms, setRooms] = useState<RoomResponse[]>([]);
  const [error, setError] = useState("");
  const days = Array.from({ length: 5 }, (_, i) => addDays(weekStart, i));
  const hours = Array.from(
    { length: END_HOUR - START_HOUR },
    (_, i) => START_HOUR + i,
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

  return (
    <>
      {error && <p>{error}</p>}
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
<div>
      <button onClick={() => setWeekStart(addDays(weekStart, -7))}>
        ← Semaine précédente
      </button>
    

      <button onClick={() => setWeekStart(startOfWeek(new Date()))}>
        Aujourd'hui
      </button>
      <button onClick={() => setWeekStart(addDays(weekStart, 7))}>
        Semaine suivante →
      </button>
</div>
  <span>
        Semaine du {formatDay(days[0])} au {formatDay(days[4])}
      </span>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "60px repeat(5, 1fr)",
        }}
      >
        <div />
        {days.map((day) => (
          <div key={day.toISOString()}>{formatDay(day)}</div>
        ))}
        {hours.map((hour) => (
          <Fragment key={hour}>
            <div>{hour} h</div>
            {days.map((day) => (
              <div
                key={day.toISOString()}
                style={{ height: HOUR_HEIGHT, border: "1px solid #ddd" }}
              />
            ))}
          </Fragment>
        ))}
      </div>
    </>
  );
};
