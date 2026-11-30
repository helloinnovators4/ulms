import { useState } from 'react';

type AuditEvent = {
  eventId: string; occurredAt: string; action: string; outcome: string;
  actorId?: string; operation?: string; targetType?: string; targetId?: string;
  reasonCode?: string; requestId?: string;
};
export function MacPlatformAuditConsole({ accessToken }: { accessToken?: string }) {
  const [from, setFrom] = useState('2026-11-29T00:00');
  const [to, setTo] = useState('2026-11-30T23:59');
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [cursor, setCursor] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const load = async (afterEventId?: string) => {
    if (!accessToken) { setError('A verified MAC OIDC session is required.'); return; }
    const start = new Date(from), end = new Date(to);
    if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start ||
      end.getTime() - start.getTime() > 31 * 86400000) {
      setError('Choose a valid date range no longer than 31 days.'); return;
    }
    setBusy(true); setError(''); setNotice('');
    try {
      const params = new URLSearchParams({ from: start.toISOString(), to: end.toISOString(), limit: '50' });
      if (afterEventId) params.set('afterEventId', afterEventId);
      const response = await fetch('/api/platform/mac/audit/events?' + params.toString(), {
        headers: { Authorization: 'Bearer ' + accessToken, Accept: 'application/json' },
      });
      if (response.status === 401 || response.status === 403) throw new Error('Access denied. A platform audit-read grant and recent MFA are required.');
      if (!response.ok) throw new Error('Platform audit events are unavailable (' + response.status + ').');
      const result = await response.json() as { items?: AuditEvent[]; nextCursor?: string | null };
      if (!Array.isArray(result.items) || result.items.some(item => !item || typeof item.eventId !== 'string' ||
        typeof item.occurredAt !== 'string' || !['SUCCESS', 'DENIED', 'FAILURE'].includes(item.outcome))) {
        throw new Error('The API returned an invalid audit event page.');
      }
      setEvents(afterEventId ? [...events, ...result.items] : result.items);
      setCursor(result.nextCursor ?? undefined);
      setNotice('Integrity-verified platform audit events loaded. Page size is limited to 50.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Audit query failed.'); }
    finally { setBusy(false); }
  };
  return <main className="mac-shell">
    <header className="mac-header"><div><p className="eyebrow">ULMS · Master Admin Console</p>
      <h1>Platform audit events</h1><p className="mac-muted">Read-only, integrity-verified platform security and administrator event history.</p></div>
    </header>
    {!accessToken && <div className="mac-alert">Sign in with a verified platform administrator OIDC session. Recent MFA and the audit-read grant are required.</div>}
    {error && <div className="mac-alert mac-error" role="alert">{error}</div>}
    {notice && <div className="mac-alert" role="status">{notice}</div>}
    <section className="mac-panel"><h2>Bounded event search</h2>
      <p className="mac-muted">UTC time range, maximum 31 days per query, 50 events per page. Event integrity is checked before records are returned.</p>
      <div className="mac-policy-grid">
        <label className="mac-field">From (device local time; submitted as UTC)<input type="datetime-local" value={from} onChange={e => setFrom(e.target.value)} /></label>
        <label className="mac-field">To (device local time; submitted as UTC)<input type="datetime-local" value={to} onChange={e => setTo(e.target.value)} /></label>
      </div>
      <button type="button" disabled={busy || !accessToken} onClick={() => { setEvents([]); setCursor(undefined); void load(); }}>{busy ? 'Loading…' : 'Search audit events'}</button>
    </section>
    <section className="mac-panel"><div className="mac-section-heading"><div><h2>Event results</h2><p className="mac-muted">{events.length} events in this result set</p></div></div>
      {events.length === 0 && <p className="mac-muted">No events loaded for the selected range.</p>}
      <div className="mac-dataset-list">{events.map(event => <article className="mac-dataset" key={event.eventId}>
        <div className="mac-dataset-top"><strong>{event.action}</strong><span className="mac-count">{event.outcome}</span></div>
        <p className="mac-muted">{new Date(event.occurredAt).toLocaleString()} · {event.operation ?? event.reasonCode ?? '—'}</p>
        <p className="mac-id">Actor: {event.actorId ?? 'Unattributed'} · Target: {event.targetType ?? '—'} / {event.targetId ?? '—'}</p>
        <p className="mac-id">Event: {event.eventId}{event.requestId ? ' · Request: ' + event.requestId : ''}</p>
      </article>)}</div>
      {cursor && <button type="button" disabled={busy} onClick={() => void load(cursor)}>Load next page</button>}
    </section>
    <p className="mac-footnote">This workspace does not export, edit or delete audit records. Raw tokens, request bodies and integrity hashes are never displayed. Audit access attempts are themselves recorded.</p>
  </main>;
}
