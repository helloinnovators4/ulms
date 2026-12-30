export function isCalendarList(value) {
  return Array.isArray(value) && value.every(item => Boolean(item) && typeof item === "object" &&
    typeof item._id === "string" && typeof item.name === "string" &&
    typeof item.timezone === "string" && typeof item.status === "string" &&
    Array.isArray(item.terms) && item.terms.every(term => Boolean(term) && typeof term === "object" &&
      typeof term.code === "string" && typeof term.name === "string" && typeof term.status === "string"));
}

export function isTimetableSlot(value) {
  return Boolean(value) && typeof value === "object" &&
    typeof value.id === "string" && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value.id) &&
    Number.isInteger(value.dayOfWeek) && value.dayOfWeek >= 1 && value.dayOfWeek <= 7 &&
    Number.isInteger(value.startMinute) && value.startMinute >= 0 && value.startMinute < 1440 &&
    Number.isInteger(value.endMinute) && value.endMinute > value.startMinute && value.endMinute <= 1440 &&
    (value.roomId === undefined || (typeof value.roomId === "string" && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value.roomId))) &&
    Array.isArray(value.staffIds) && value.staffIds.every(id => typeof id === "string") &&
    Array.isArray(value.cohortIds) && value.cohortIds.every(id => typeof id === "string");
}

export function isTimetable(value) {
  return Boolean(value) && typeof value === "object" &&
    typeof value._id === "string" && typeof value.calendarId === "string" &&
    typeof value.termCode === "string" && typeof value.timezone === "string" &&
    ["draft", "published"].includes(value.status) &&
    typeof value.updatedAt === "string" && Number.isFinite(Date.parse(value.updatedAt)) &&
    Array.isArray(value.slots) && value.slots.every(isTimetableSlot);
}

export function isTimetableList(value) {
  return Array.isArray(value) && value.every(isTimetable);
}

export function formatTimetableTime(minute) {
  if (!Number.isInteger(minute) || minute < 0 || minute > 1440) return "";
  return String(Math.floor(minute / 60)).padStart(2, "0") + ":" + String(minute % 60).padStart(2, "0");
}

export function parseTimetableTime(value) {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return -1;
  const hour = Number(match[1]), minute = Number(match[2]);
  return hour <= 24 && minute < 60 && (hour < 24 || minute === 0) ? hour * 60 + minute : -1;
}

export function splitTimetableIds(value) {
  return value.split(",").map(item => item.trim()).filter(Boolean);
}
