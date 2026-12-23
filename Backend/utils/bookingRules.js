export const REALTY_PREPARER = "DPS Realty";
export const PUBLIC_DURATIONS = [15, 30, 60, 90, 120];
export const STAFF_DURATIONS = [10, 15, 30, 60];
export const VISIT_FORMATS = new Set(["in_person", "phone", "virtual"]);

// Public (client) bookings may only request in-person visits with these preparers.
// Staff bookings are not restricted.
export const IN_PERSON_ONLY_PUBLIC_PREPARERS = new Set(["Pierre Polidor"]);

// Public-only weekly blackouts: preparer -> [{ day (0=Sun), startMin, endMin }]
const PUBLIC_PREPARER_BLACKOUTS = {
  "Severe Jacquet": [{ day: 3, start: 17 * 60, end: 21 * 60 }],
};

const EASTERN_TIME_ZONE = "America/New_York";
const PUBLIC_BOOKING_NOTICE_MS = 0;

const easternPartsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: EASTERN_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

export function validVisitFormat(value) {
  return value == null || VISIT_FORMATS.has(value);
}

export function toMinutes(time) {
  if (typeof time !== "string") return null;
  const match = /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(time);
  if (!match) return null;

  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour < 1 || hour > 12 || minute > 59) return null;

  return ((hour % 12) + (match[3] === "PM" ? 12 : 0)) * 60 + minute;
}

export function getPublicDuration(value) {
  const duration = Number(value ?? 30);
  return PUBLIC_DURATIONS.includes(duration) ? duration : null;
}

export function formatTime(totalMinutes) {
  const hour24 = Math.floor(totalMinutes / 60);
  const minute = totalMinutes % 60;
  return `${hour24 % 12 || 12}:${String(minute).padStart(2, "0")} ${
    hour24 >= 12 ? "PM" : "AM"
  }`;
}

export function getTimeRange(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? "")) return null;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day ||
    date.getDay() === 0
  ) {
    return null;
  }

  const taxSeason = month >= 2 && month <= 4;

  if (taxSeason) {
    // Published hours: Mon-Fri 9 AM-9 PM, Sat 10 AM-7 PM.
    return {
      opens: date.getDay() === 6 ? 10 * 60 : 9 * 60,
      closes: date.getDay() === 6 ? 19 * 60 : 21 * 60,
    };
  }

  // Off-season: Mon-Sat 10 AM-6 PM.
  return { opens: 10 * 60, closes: 18 * 60 };
}

/**
 * Staff booking hours: same as public hours, plus Sundays 11 AM-7 PM.
 * Clients still cannot book Sundays (getTimeRange returns null for them).
 */
export function getStaffTimeRange(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? "")) return null;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  if (date.getDay() === 0) {
    return { opens: 11 * 60, closes: 19 * 60 };
  }

  return getTimeRange(value);
}

/**
 * Recurring public-booking blackout for a preparer on a given date.
 * Returns { start, end } in minutes, or null when no blackout applies.
 */
export function publicBookingBlackout(preparer, date) {
  const rules = PUBLIC_PREPARER_BLACKOUTS[preparer];
  if (!rules || !getTimeRange(date)) return null;

  const [year, month, day] = date.split("-").map(Number);
  const dayOfWeek = new Date(year, month - 1, day).getDay();

  return rules.find((rule) => rule.day === dayOfWeek) ?? null;
}

/**
 * Remove publicly blacked-out start times ("H:MM AM/PM" labels) for a preparer.
 */
export function filterPublicBlackoutTimes(preparer, date, times) {
  const blackout = publicBookingBlackout(preparer, date);
  const list = times ?? [];
  if (!blackout) return list;

  return list.filter((time) => {
    const start = toMinutes(time);
    return start === null || start < blackout.start || start >= blackout.end;
  });
}

function easternParts(instant) {
  return Object.fromEntries(
    easternPartsFormatter
      .formatToParts(instant)
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, Number(part.value)])
  );
}

function sameEasternLocalTime(parts, year, month, day, hour, minute) {
  return (
    parts.year === year &&
    parts.month === month &&
    parts.day === day &&
    parts.hour === hour &&
    parts.minute === minute
  );
}

export function easternAppointmentStartMs(date, startMinutes) {
  if (!getTimeRange(date) || startMinutes === null) return null;

  const [year, month, day] = date.split("-").map(Number);
  const hour = Math.floor(startMinutes / 60);
  const minute = startMinutes % 60;
  const nominalUtc = Date.UTC(year, month - 1, day, hour, minute);

  // Verify both possible Eastern offsets so future DST changes are handled.
  for (const offsetHours of [5, 4]) {
    const instantMs = nominalUtc + offsetHours * 60 * 60 * 1000;
    const parts = easternParts(new Date(instantMs));

    if (sameEasternLocalTime(parts, year, month, day, hour, minute)) {
      return instantMs;
    }
  }

  return null;
}

export function meetsPublicBookingNotice(date, startMinutes, nowMs = Date.now()) {
  const appointmentStartMs = easternAppointmentStartMs(date, startMinutes);
  return (
    appointmentStartMs !== null &&
    appointmentStartMs - nowMs >= PUBLIC_BOOKING_NOTICE_MS
  );
}

export function overlaps(requestedStart, _requestedDuration, appointment) {
  const existingStart = toMinutes(appointment?.appointment_time);
  if (existingStart === null) return true;

  // Deliberate product rule: only identical start times conflict.
  return requestedStart === existingStart;
}

export function availableTimesFor(
  date,
  duration,
  appointments,
  enforceNotice = false,
  nowMs = Date.now()
) {
  const range = getTimeRange(date);
  if (!range) return [];

  const slots = [];

  for (let start = range.opens; start < range.closes; start += 15) {
    if (enforceNotice && !meetsPublicBookingNotice(date, start, nowMs)) {
      continue;
    }

    if (
      !(appointments ?? []).some(
        (item) => item && toMinutes(item.appointment_time) === start
      )
    ) {
      slots.push(formatTime(start));
    }
  }

  return slots;
}
