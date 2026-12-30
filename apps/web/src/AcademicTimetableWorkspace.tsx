import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { isCalendarList, isTimetable, isTimetableList, formatTimetableTime as timeText, parseTimetableTime as parseTime, splitTimetableIds as splitIds } from "./timetable-workspace-contract.mjs";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
type CalendarTerm = { code: string; name: string; status: string };
type Calendar = { _id: string; name: string; timezone: string; status: string; terms: CalendarTerm[] };
type TimetableSlot = {
  id: string; dayOfWeek: number; startMinute: number; endMinute: number;
  roomId?: string; staffIds: string[]; cohortIds: string[];
};
type Timetable = {
  _id: string; calendarId: string; termCode: string; timezone: string; status: "draft" | "published";
  slots: TimetableSlot[]; updatedAt: string; publishedAt?: string;
};
type Availability = "loading" | "ready" | "unauthorized" | "unavailable";

const days = [
  { value: 1, label: "Monday" }, { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" }, { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" }, { value: 6, label: "Saturday" }, { value: 7, label: "Sunday" }
];
const errorText = (error: unknown) =>
  error instanceof Error && error.message === "AUTH" ? "Your account is not authorized to manage academic timetables."
  : error instanceof Error && error.message === "API" ? "The timetable service is unavailable. No sample or local records are displayed."
  : error instanceof Error ? error.message : "The timetable operation could not be completed.";

const blankSlot = (): TimetableSlot => ({
  id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : "slot-" + Math.random().toString(36).slice(2),
  dayOfWeek: 1, startMinute: 540, endMinute: 600, staffIds: [], cohortIds: []
});
export default function AcademicTimetableWorkspace({ request }: { request: ApiRequest }) {
  const [calendars, setCalendars] = useState<Calendar[]>([]);
  const [timetables, setTimetables] = useState<Timetable[]>([]);
  const [calendarId, setCalendarId] = useState("");
  const [termCode, setTermCode] = useState("");
  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [availability, setAvailability] = useState<Availability>("loading");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const sequence = useRef(0);
  const mutation = useRef(0);

  const load = useCallback(async () => {
    const current = ++sequence.current;
    setLoading(true); setAvailability("loading"); setError("");
    try {
      const [calendarResult, timetableResult]: [unknown, unknown] = await Promise.all([
        request<unknown>("/academic/calendars"),
        request<unknown>("/academic/timetables")
      ]);
      if (current !== sequence.current) return;
      if (!isCalendarList(calendarResult) || !isTimetableList(timetableResult)) {
        throw new Error("The timetable response failed validation.");
      }
      const eligible = calendarResult.filter(calendar => calendar.status === "published" &&
        calendar.terms.some(term => term.status === "scheduled" || term.status === "active"));
      setCalendars(calendarResult);
      setTimetables(timetableResult);
      setCalendarId(existing => eligible.some(calendar => calendar._id === existing) ? existing : eligible[0]?._id ?? "");
      setTermCode(existing => {
        const selected = eligible.find(calendar => calendar._id === calendarId) ?? eligible[0];
        return selected?.terms.some(term => term.code === existing && (term.status === "scheduled" || term.status === "active"))
          ? existing : selected?.terms.find(term => term.status === "scheduled" || term.status === "active")?.code ?? "";
      });
      setAvailability("ready");
    } catch (cause) {
      if (current !== sequence.current) return;
      setCalendars([]); setTimetables([]); setSlots([]);
      setAvailability(cause instanceof Error && cause.message === "AUTH" ? "unauthorized" : "unavailable");
      setError(errorText(cause));
    } finally {
      if (current === sequence.current) setLoading(false);
    }
  }, [request, calendarId]);

  useEffect(() => { void load(); return () => { sequence.current += 1; mutation.current += 1; }; }, [load]);

  const selectedCalendar = calendars.find(calendar => calendar._id === calendarId);
  const selectedTerm = selectedCalendar?.terms.find(term => term.code === termCode);
  const selectedTimetable = timetables.find(item => item.calendarId === calendarId && item.termCode === termCode);
  const eligibleCalendars = useMemo(() => calendars.filter(calendar => calendar.status === "published" &&
    calendar.terms.some(term => term.status === "scheduled" || term.status === "active")), [calendars]);

  useEffect(() => {
    if (selectedTimetable) setSlots(selectedTimetable.slots.map(slot => ({ ...slot, staffIds: [...slot.staffIds], cohortIds: [...slot.cohortIds] })));
    else setSlots([]);
  }, [selectedTimetable?._id, selectedTimetable?.updatedAt, calendarId, termCode]);

  const updateSlot = (index: number, patch: Partial<TimetableSlot>) =>
    setSlots(current => current.map((slot, position) => position === index ? { ...slot, ...patch } : slot));

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedCalendar || !selectedTerm || slots.length === 0) return;
    const current = ++mutation.current;
    setSaving(true); setError(""); setNotice("");
    try {
      const isUpdate = Boolean(selectedTimetable);
      const path = isUpdate
        ? "/academic/timetables/" + encodeURIComponent(calendarId) + "/" + encodeURIComponent(termCode)
        : "/academic/timetables";
      const result: unknown = await request<unknown>(path, {
        method: isUpdate ? "PUT" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(isUpdate
          ? { expectedUpdatedAt: selectedTimetable!.updatedAt, slots }
          : { calendarId, termCode, slots })
      });
      if (current !== mutation.current) return;
      if (!isTimetable(result)) throw new Error("The saved timetable response failed validation.");
      setNotice(isUpdate ? "Draft timetable saved." : "Draft timetable created.");
      await load();
    } catch (cause) {
      if (current === mutation.current) setError(errorText(cause));
    } finally {
      if (current === mutation.current) setSaving(false);
    }
  };

  const publish = async () => {
    if (!selectedTimetable || selectedTimetable.status !== "draft") return;
    const current = ++mutation.current;
    setSaving(true); setError(""); setNotice("");
    try {
      const result: unknown = await request<unknown>(
        "/academic/timetables/" + encodeURIComponent(calendarId) + "/" + encodeURIComponent(termCode) + "/publish",
        { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ expectedUpdatedAt: selectedTimetable.updatedAt }) }
      );
      if (current !== mutation.current) return;
      if (!isTimetable(result)) throw new Error("The published timetable response failed validation.");
      setNotice("Timetable published.");
      await load();
    } catch (cause) {
      if (current === mutation.current) setError(errorText(cause));
    } finally {
      if (current === mutation.current) setSaving(false);
    }
  };

  if (availability === "loading" && loading) return <section className="panel" aria-busy="true"><div className="panel-head"><div><h2>Timetable scheduling</h2><p>Loading tenant academic calendars and timetables…</p></div></div></section>;
  if (availability === "unauthorized" || availability === "unavailable") return <section className="panel"><div className="panel-head"><div><h2>Timetable scheduling</h2><p>{error}</p></div><button type="button" className="btn secondary" onClick={() => void load()}>Retry</button></div></section>;

  return <div className="workspace-stack">
    <section className="panel">
      <div className="panel-head"><div><h2>Timetable scheduling</h2><p>Build and publish weekly room, staff and cohort schedules within a published academic term.</p></div><button type="button" className="btn secondary" onClick={() => void load()} disabled={loading}>Refresh</button></div>
      {notice && <p className="success-message" role="status">{notice}</p>}
      {error && <p className="alert" role="alert">{error}</p>}
      {eligibleCalendars.length === 0 ? <p className="empty-state">No published academic calendar with a scheduled or active term is available for timetable planning.</p> : <>
        <div className="form-grid">
          <label>Academic calendar<select value={calendarId} onChange={event => {
            const next = event.target.value;
            setCalendarId(next);
            const calendar = eligibleCalendars.find(item => item._id === next);
            setTermCode(calendar?.terms.find(term => term.status === "scheduled" || term.status === "active")?.code ?? "");
          }}>
            {eligibleCalendars.map(calendar => <option key={calendar._id} value={calendar._id}>{calendar.name} · {calendar.timezone}</option>)}
          </select></label>
          <label>Academic term<select value={termCode} onChange={event => setTermCode(event.target.value)}>
            {(selectedCalendar?.terms ?? []).filter(term => term.status === "scheduled" || term.status === "active")
              .map(term => <option key={term.code} value={term.code}>{term.name} · {term.code}</option>)}
          </select></label>
        </div>
        {selectedTerm && <div className="section-title"><div><p className="eyebrow">SELECTED TERM</p><h3>{selectedCalendar?.name} · {selectedTerm.name}</h3><p>Timezone: {selectedCalendar?.timezone} · Term status: {selectedTerm.status}</p></div>
          <span className={"status-pill " + (selectedTimetable?.status === "published" ? "success" : "pending")}>{selectedTimetable?.status ?? "not created"}</span>
        </div>}
      </>}
    </section>
    {selectedCalendar && selectedTerm && <section className="panel">
      <div className="panel-head"><div><h2>{selectedTimetable?.status === "published" ? "Published timetable" : "Weekly schedule editor"}</h2><p>{selectedTimetable ? selectedTimetable.slots.length + " scheduled session(s)" : "No timetable exists for this term yet."} · Server validates room, staff and cohort overlap rules.</p></div></div>
      {selectedTimetable?.status === "published" ? <div className="table-wrap"><table><thead><tr><th>Day</th><th>Time</th><th>Room</th><th>Staff</th><th>Cohorts</th></tr></thead><tbody>
        {selectedTimetable.slots.map(slot => <tr key={slot.id}><td>{days.find(day => day.value === slot.dayOfWeek)?.label}</td><td>{timeText(slot.startMinute)}–{timeText(slot.endMinute)}</td><td>{slot.roomId ?? "—"}</td><td>{slot.staffIds.join(", ") || "—"}</td><td>{slot.cohortIds.join(", ") || "—"}</td></tr>)}
      </tbody></table></div> : <form className="form-panel" onSubmit={save}>
        {slots.map((slot, index) => <fieldset className="term-editor" key={slot.id}>
          <legend>Session {index + 1}</legend>
          <div className="term-grid">
            <label>Session ID<input required maxLength={128} value={slot.id} onChange={event => updateSlot(index, { id: event.target.value })}/></label>
            <label>Day<select value={slot.dayOfWeek} onChange={event => updateSlot(index, { dayOfWeek: Number(event.target.value) })}>{days.map(day => <option key={day.value} value={day.value}>{day.label}</option>)}</select></label>
            <label>Start time<input type="time" required value={timeText(slot.startMinute)} onChange={event => updateSlot(index, { startMinute: parseTime(event.target.value) })}/></label>
            <label>End time<input type="time" required value={timeText(slot.endMinute)} onChange={event => updateSlot(index, { endMinute: parseTime(event.target.value) })}/></label>
            <label>Room ID<input maxLength={128} value={slot.roomId ?? ""} onChange={event => updateSlot(index, { roomId: event.target.value || undefined })}/></label>
            <label>Staff IDs (comma-separated)<input value={slot.staffIds.join(", ")} onChange={event => updateSlot(index, { staffIds: splitIds(event.target.value) })}/></label>
            <label>Cohort IDs (comma-separated)<input value={slot.cohortIds.join(", ")} onChange={event => updateSlot(index, { cohortIds: splitIds(event.target.value) })}/></label>
          </div>
          <button type="button" className="text-button" disabled={slots.length <= 1} onClick={() => setSlots(current => current.filter((_, position) => position !== index))}>Remove session</button>
        </fieldset>)}
        <div className="form-actions"><button type="button" className="btn secondary" disabled={slots.length >= 2000} onClick={() => setSlots(current => [...current, blankSlot()])}>＋ Add session</button>
          <button type="submit" className="btn primary" disabled={saving || slots.length === 0}>{saving ? "Saving…" : selectedTimetable ? "Save draft" : "Create draft timetable"}</button>
          {selectedTimetable?.status === "draft" && <button type="button" className="btn secondary" disabled={saving} onClick={() => void publish()}>Publish timetable</button>}
        </div>
      </form>}
    </section>}
    <p className="inline-note">Timetables are tenant-scoped and saved against the selected academic calendar term. Resource IDs must be selected from verified institutional room, staff and cohort registries once those adapters are connected; this workspace does not invent resource records.</p>
  </div>;
}
