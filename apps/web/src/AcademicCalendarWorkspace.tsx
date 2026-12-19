import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { isCalendarList, isCalendarMutationResult, type CalendarRecord } from './academic-admin-contract.mjs';
import { buildCalendarDraftPayload, buildCalendarMetadataPayload, buildCalendarTermsPayload, type CalendarTermDraft } from './calendar-input.mjs';

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
type RevisionRecord = { _id: string; action: string; recordedAt: string; recordedBy: string; reason?: string };

const emptyTerm = (): CalendarTermDraft => ({ code: '', name: '', startDate: '', endDate: '' });
const initialForm = { academicYearCode: '', name: '', timezone: 'UTC', startDate: '', endDate: '', policyId: '' };

function apiMessage(error: unknown): string {
  const code = error instanceof Error ? error.message : '';
  if (code === 'AUTH') return 'You do not have permission to access academic calendars in this tenant.';
  if (code === 'API') return 'The academic calendar API is unavailable in this deployment. No sample data is displayed.';
  return 'The academic calendar operation could not be completed. Refresh and retry.';
}

export default function AcademicCalendarWorkspace({ request }: { request: ApiRequest }) {
  const [calendars, setCalendars] = useState<CalendarRecord[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [form, setForm] = useState(initialForm);
  const [terms, setTerms] = useState<CalendarTermDraft[]>([emptyTerm()]);
  const [revisions, setRevisions] = useState<RevisionRecord[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [showRevisions, setShowRevisions] = useState(false);
  const [restoreReason, setRestoreReason] = useState('');
  const [cancelTermCode, setCancelTermCode] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const requestSequence = useRef(0);
  const lastRequest = useRef(request);

  const selected = useMemo(() => calendars.find(item => item._id === selectedId) ?? null, [calendars, selectedId]);

  const load = useCallback(async () => {
    const sequence = ++requestSequence.current;
    setBusy(false);
    setError('');
    try {
      const result = await request<unknown>('/academic/calendars?limit=100');
      if (sequence !== requestSequence.current) return;
      if (!isCalendarList(result)) throw new Error('API');
      setCalendars(result);
      setSelectedId(current => result.some(item => item._id === current) ? current : result[0]?._id ?? '');
    } catch (cause) {
      if (sequence !== requestSequence.current) return;
      setError(apiMessage(cause));
      setCalendars([]);
      setSelectedId('');
    }
  }, [request]);

  useEffect(() => {
    if (lastRequest.current !== request) {
      requestSequence.current += 1;
      lastRequest.current = request;
      setCalendars([]);
      setSelectedId('');
      setForm(initialForm);
      setTerms([emptyTerm()]);
      setRevisions([]);
      setShowCreate(false);
      setShowRevisions(false);
      setCancelTermCode('');
      setCancelReason('');
      setError('');
      setNotice('');
    }
    void load();
    return () => { requestSequence.current += 1; };
  }, [load, request]);

  useEffect(() => {
    setCancelTermCode('');
    setCancelReason('');
    setShowRevisions(false);
    setRevisions([]);
    setShowCreate(false);
    setRestoreReason('');
    if (!selected) return;
    requestSequence.current += 1;
    setBusy(false);
    setForm({
      academicYearCode: selected.academicYearCode,
      name: selected.name,
      timezone: selected.timezone,
      startDate: selected.startDate.slice(0, 10),
      endDate: selected.endDate.slice(0, 10),
      policyId: selected.policyRef?.policyId ?? ''
    });
    setTerms(selected.terms.map(term => ({
      code: term.code, name: term.name, startDate: term.startDate.slice(0, 10), endDate: term.endDate.slice(0, 10),
      ...(term.registrationStartDate ? { registrationStartDate: term.registrationStartDate.slice(0, 10) } : {}),
      ...(term.registrationEndDate ? { registrationEndDate: term.registrationEndDate.slice(0, 10) } : {}),
      ...(term.examinationStartDate ? { examinationStartDate: term.examinationStartDate.slice(0, 10) } : {}),
      ...(term.examinationEndDate ? { examinationEndDate: term.examinationEndDate.slice(0, 10) } : {})
    })));
  }, [selected]);

  const mutate = async (path: string, method: string, payload?: unknown, expected?: object) => {
    const sequence = ++requestSequence.current;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await request<unknown>(path, {
        method,
        ...(payload === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      });
      if (sequence !== requestSequence.current) return false;
      if (expected && !isCalendarMutationResult(result, expected)) throw new Error('API');
      if (result && typeof result === 'object' && !Array.isArray(result) && isCalendarMutationResult(result, {})) {
        const calendar = result as CalendarRecord;
        setCalendars(current => [calendar, ...current.filter(item => item._id !== calendar._id)]);
        setSelectedId(calendar._id);
      } else {
        await load();
      }
      setNotice('Academic calendar change saved.');
      return true;
    } catch (cause) {
      if (sequence === requestSequence.current) setError(apiMessage(cause));
      return false;
    } finally {
      if (sequence === requestSequence.current) setBusy(false);
    }
  };

  const createCalendar = async (event: FormEvent) => {
    event.preventDefault();
    try {
      const payload = buildCalendarDraftPayload({ ...form, terms });
      const success = await mutate('/academic/calendars', 'POST', payload, {
        academicYearCode: payload.academicYearCode, name: payload.name, timezone: payload.timezone,
        startDate: payload.startDate, endDate: payload.endDate, status: 'draft',
        ...(payload.policyId ? { policyId: payload.policyId } : {})
      });
      if (success) { setShowCreate(false); setForm(initialForm); setTerms([emptyTerm()]); }
    } catch (cause) {
      setError(apiMessage(cause));
    }
  };

  const updateMetadata = async () => {
    if (!selected) return;
    try {
      const payload = buildCalendarMetadataPayload(form, terms);
      await mutate(`/academic/calendars/${encodeURIComponent(selected._id)}`, 'PATCH',
        { ...payload, expectedUpdatedAt: selected.updatedAt },
        { academicYearCode: payload.academicYearCode, name: payload.name, timezone: payload.timezone, startDate: payload.startDate, endDate: payload.endDate, status: 'draft' });
    } catch (cause) { setError(apiMessage(cause)); }
  };

  const updateTerms = async () => {
    if (!selected) return;
    try {
      const payload = buildCalendarTermsPayload(terms, selected);
      await mutate(`/academic/calendars/${encodeURIComponent(selected._id)}/terms`, 'PATCH',
        { terms: payload, expectedUpdatedAt: selected.updatedAt }, { terms: payload });
    } catch (cause) { setError(apiMessage(cause)); }
  };

  const lifecycle = async (action: 'publish' | 'archive' | 'reopen') => {
    if (!selected) return;
    const method = action === 'publish' ? 'POST' : 'PATCH';
    const payload = action === 'publish' ? undefined : { expectedUpdatedAt: selected.updatedAt };
    const expectedStatus = action === 'archive' ? 'archived' : 'published';
    await mutate(`/academic/calendars/${encodeURIComponent(selected._id)}/${action}`, method, payload, { status: expectedStatus });
  };

  const termLifecycle = async (termCode: string, action: 'activate' | 'complete' | 'cancel', reason = '') => {
    if (!selected) return;
    const payload: Record<string, string> = { expectedUpdatedAt: selected.updatedAt };
    if (action === 'cancel') {
      const boundedReason = reason.trim();
      if (boundedReason.length < 5 || boundedReason.length > 500) { setError('A cancellation reason of 5–500 characters is required.'); return; }
      payload.reason = boundedReason;
    }
    const expectedTermStatus = action === 'activate' ? 'active' : action === 'complete' ? 'completed' : 'cancelled';
    const success = await mutate(`/academic/calendars/${encodeURIComponent(selected._id)}/terms/${encodeURIComponent(termCode)}/${action}`, 'PATCH', payload, { termCode, termStatus: expectedTermStatus });
    if (success && action === 'cancel') { setCancelTermCode(''); setCancelReason(''); }
  };

  const loadRevisions = async () => {
    if (!selected) return;
    const sequence = ++requestSequence.current;
    setBusy(true);
    setError('');
    try {
      const result = await request<unknown>(`/academic/calendars/${encodeURIComponent(selected._id)}/revisions?limit=50`);
      if (sequence !== requestSequence.current) return;
      if (!Array.isArray(result) || !result.every(item => item && typeof item === 'object' &&
          typeof item._id === 'string' && typeof item.action === 'string' &&
          typeof item.recordedAt === 'string' && typeof item.recordedBy === 'string')) throw new Error('API');
      setRevisions(result as RevisionRecord[]);
      setShowRevisions(true);
    } catch (cause) { if (sequence === requestSequence.current) setError(apiMessage(cause)); }
    finally { if (sequence === requestSequence.current) setBusy(false); }
  };

  const restoreRevision = async (revisionId: string) => {
    if (!selected) return;
    const reason = restoreReason.trim();
    if (reason.length < 5 || reason.length > 500) { setError('A restore reason of 5–500 characters is required.'); return; }
    const success = await mutate(`/academic/calendars/${encodeURIComponent(selected._id)}/revisions/restore`, 'POST',
      { sourceRevisionId: revisionId, expectedUpdatedAt: selected.updatedAt, reason }, { status: 'draft' });
    if (success) { setShowRevisions(false); setRestoreReason(''); }
  };

  const updateTerm = (index: number, field: keyof CalendarTermDraft, value: string) => {
    setTerms(current => current.map((term, position) => position === index ? { ...term, [field]: value } : term));
  };

  return (
    <section className="academic-workspace-panel">
      <div className="academic-calendar-toolbar">
        <div><h3>Academic calendars</h3><p>Draft, publish, revise and manage term lifecycle with optimistic concurrency.</p></div>
        <div className="academic-calendar-actions">
          <button type="button" className="academic-secondary-button" onClick={() => void load()} disabled={busy}>Refresh</button>
          <button type="button" className="academic-primary-button" onClick={() => { setShowCreate(value => !value); setError(''); }} disabled={busy}>Create calendar</button>
        </div>
      </div>
      {error && <p className="academic-inline-error" role="alert">{error}</p>}
      {notice && <p className="academic-inline-success" role="status">{notice}</p>}
      {showCreate && (
        <form className="academic-calendar-form" onSubmit={createCalendar}>
          <h4>Create a draft calendar</h4>
          <div className="academic-form-grid">
            <label>Academic year code<input required value={form.academicYearCode} onChange={event => setForm(current => ({ ...current, academicYearCode: event.target.value }))} /></label>
            <label>Calendar name<input required value={form.name} onChange={event => setForm(current => ({ ...current, name: event.target.value }))} /></label>
            <label>Timezone<input required value={form.timezone} onChange={event => setForm(current => ({ ...current, timezone: event.target.value }))} /></label>
            <label>Start date<input type="date" required value={form.startDate} onChange={event => setForm(current => ({ ...current, startDate: event.target.value }))} /></label>
            <label>End date<input type="date" required value={form.endDate} onChange={event => setForm(current => ({ ...current, endDate: event.target.value }))} /></label>
            <label>Calendar policy ID (optional)<input value={form.policyId} onChange={event => setForm(current => ({ ...current, policyId: event.target.value }))} /></label>
          </div>
          <h4>Initial terms</h4>
          {terms.map((term, index) => (
            <div className="academic-term-row" key={index}>
              <label>Term code<input required value={term.code} onChange={event => updateTerm(index, 'code', event.target.value)} /></label>
              <label>Term name<input required value={term.name} onChange={event => updateTerm(index, 'name', event.target.value)} /></label>
              <label>Start<input type="date" required value={term.startDate} onChange={event => updateTerm(index, 'startDate', event.target.value)} /></label>
              <label>End<input type="date" required value={term.endDate} onChange={event => updateTerm(index, 'endDate', event.target.value)} /></label>
              <button type="button" className="academic-secondary-button" onClick={() => setTerms(current => current.filter((_, position) => position !== index))} disabled={terms.length <= 1}>Remove term</button>
            </div>
          ))}
          <div className="academic-calendar-actions">
            <button type="button" className="academic-secondary-button" onClick={() => setTerms(current => [...current, emptyTerm()])}>Add term</button>
            <button type="submit" className="academic-primary-button" disabled={busy}>Save draft calendar</button>
            <button type="button" className="academic-secondary-button" onClick={() => setShowCreate(false)}>Cancel</button>
          </div>
        </form>
      )}
      <div className="academic-calendar-list">
        <label>Select calendar
          <select value={selectedId} onChange={event => setSelectedId(event.target.value)} disabled={busy}>
            <option value="">No calendar selected</option>
            {calendars.map(calendar => <option key={calendar._id} value={calendar._id}>{calendar.academicYearCode} · {calendar.name} ({calendar.status})</option>)}
          </select>
        </label>
        {!calendars.length && !error && <p className="academic-form-help">No calendars are currently available in this tenant.</p>}
      </div>
      {selected && (
        <div className="academic-calendar-detail">
          <div className="academic-calendar-toolbar">
            <div><h4>{selected.name}</h4><p>{selected.academicYearCode} · {selected.timezone} · {selected.status} · {selected.policyRef ? `Policy ${selected.policyRef.policyCode} v${selected.policyRef.version}` : 'No policy pinned'} · Revision timestamp {selected.updatedAt}</p></div>
            <div className="academic-calendar-actions">
              {selected.status === 'draft' && <button type="button" className="academic-primary-button" onClick={() => void lifecycle('publish')} disabled={busy}>Publish</button>}
              {selected.status === 'published' && <button type="button" className="academic-secondary-button" onClick={() => void lifecycle('archive')} disabled={busy}>Archive</button>}
              {selected.status === 'archived' && <button type="button" className="academic-secondary-button" onClick={() => void lifecycle('reopen')} disabled={busy}>Reopen</button>}
              <button type="button" className="academic-secondary-button" onClick={() => void loadRevisions()} disabled={busy}>Revision history</button>
            </div>
          </div>
          {selected.status === 'draft' && (
            <div className="academic-calendar-form">
              <h4>Draft metadata</h4>
              <div className="academic-form-grid">
                <label>Academic year code<input value={form.academicYearCode} onChange={event => setForm(current => ({ ...current, academicYearCode: event.target.value }))} /></label>
                <label>Calendar name<input value={form.name} onChange={event => setForm(current => ({ ...current, name: event.target.value }))} /></label>
                <label>Timezone<input value={form.timezone} onChange={event => setForm(current => ({ ...current, timezone: event.target.value }))} /></label>
                <label>Start date<input type="date" value={form.startDate} onChange={event => setForm(current => ({ ...current, startDate: event.target.value }))} /></label>
                <label>End date<input type="date" value={form.endDate} onChange={event => setForm(current => ({ ...current, endDate: event.target.value }))} /></label>
              </div>
              <h4>Draft terms</h4>
              {terms.map((term, index) => (
                <div className="academic-term-row" key={index}>
                  <label>Term code<input value={term.code} onChange={event => updateTerm(index, 'code', event.target.value)} /></label>
                  <label>Term name<input value={term.name} onChange={event => updateTerm(index, 'name', event.target.value)} /></label>
                  <label>Start<input type="date" value={term.startDate} onChange={event => updateTerm(index, 'startDate', event.target.value)} /></label>
                  <label>End<input type="date" value={term.endDate} onChange={event => updateTerm(index, 'endDate', event.target.value)} /></label>
                  <button type="button" className="academic-secondary-button" onClick={() => setTerms(current => current.filter((_, position) => position !== index))} disabled={terms.length <= 1}>Remove term</button>
                </div>
              ))}
              <div className="academic-calendar-actions">
                <button type="button" className="academic-secondary-button" onClick={() => setTerms(current => [...current, emptyTerm()])}>Add term</button>
              </div>
              <div className="academic-calendar-actions">
                <button type="button" className="academic-primary-button" onClick={() => void updateMetadata()} disabled={busy}>Save metadata</button>
                <button type="button" className="academic-secondary-button" onClick={() => void updateTerms()} disabled={busy}>Save terms</button>
              </div>
            </div>
          )}
          <div className="academic-calendar-terms">
            <h4>Terms</h4>
            {selected.terms.map(term => (
              <div className="academic-calendar-term" key={term.code}>
                <div><strong>{term.code} · {term.name}</strong><span>{term.startDate.slice(0, 10)} — {term.endDate.slice(0, 10)} · {term.status}</span></div>
                {selected.status === 'published' && (
                  <div className="academic-calendar-actions">
                    {term.status === 'scheduled' && <button type="button" className="academic-secondary-button" onClick={() => void termLifecycle(term.code, 'activate')} disabled={busy}>Activate</button>}
                    {term.status === 'active' && <button type="button" className="academic-secondary-button" onClick={() => void termLifecycle(term.code, 'complete')} disabled={busy}>Complete</button>}
                    {term.status === 'scheduled' && <button type="button" className="academic-secondary-button" onClick={() => { setCancelTermCode(term.code); setCancelReason(''); }} disabled={busy}>Cancel term</button>}
                  </div>
                )}
                {cancelTermCode === term.code && (
                  <div className="academic-term-cancel-form">
                    <label>Cancellation reason (5–500 characters)<textarea value={cancelReason} onChange={event => setCancelReason(event.target.value)} rows={2} /></label>
                    <div className="academic-calendar-actions">
                      <button type="button" className="academic-primary-button" onClick={() => void termLifecycle(term.code, 'cancel', cancelReason)} disabled={busy}>Confirm cancellation</button>
                      <button type="button" className="academic-secondary-button" onClick={() => { setCancelTermCode(''); setCancelReason(''); }}>Keep term</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
          {showRevisions && (
            <div className="academic-calendar-form">
              <div className="academic-calendar-toolbar"><h4>Immutable revision history</h4><button type="button" className="academic-secondary-button" onClick={() => setShowRevisions(false)}>Close</button></div>
              <label>Restore reason (5–500 characters)<textarea value={restoreReason} onChange={event => setRestoreReason(event.target.value)} rows={2} /></label>
              {revisions.map(revision => (
                <div className="academic-calendar-term" key={revision._id}>
                  <div><strong>{revision.action}</strong><span>{revision.recordedAt} · {revision.recordedBy}{revision.reason ? ` · ${revision.reason}` : ''}</span></div>
                  <button type="button" className="academic-secondary-button" onClick={() => void restoreRevision(revision._id)} disabled={busy}>Restore as new draft revision</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
