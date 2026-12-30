export interface TimetableSlotContract {
  id: string;
  dayOfWeek: number;
  startMinute: number;
  endMinute: number;
  roomId?: string;
  staffIds: string[];
  cohortIds: string[];
}
export interface TimetableContract {
  _id: string;
  calendarId: string;
  termCode: string;
  timezone: string;
  status: "draft" | "published";
  slots: TimetableSlotContract[];
  updatedAt: string;
  publishedAt?: string;
}
export interface CalendarTermContract { code: string; name: string; status: string }
export interface CalendarContract { _id: string; name: string; timezone: string; status: string; terms: CalendarTermContract[] }
export function isCalendarList(value: unknown): value is CalendarContract[];
export function isTimetableSlot(value: unknown): value is TimetableSlotContract;
export function isTimetable(value: unknown): value is TimetableContract;
export function isTimetableList(value: unknown): value is TimetableContract[];
export function formatTimetableTime(minute: number): string;
export function parseTimetableTime(value: string): number;
export function splitTimetableIds(value: string): string[];
