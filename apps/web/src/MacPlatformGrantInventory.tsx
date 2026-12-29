import { useEffect, useMemo, useRef, useState } from 'react';

type Grant = {
  actorId: string;
  permission: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'REVOKED' | 'EXPIRED';
  validFrom: string;
  validUntil: string;
  grantedBy: string;
  grantReference: string;
};
type GrantPage = { items: Grant[]; nextCursor: string | null };
const API = '/api/platform/mac/grants';

export function MacPlatformGrantInventory({ accessToken }: { accessToken?: string }) {
  const [items, setItems] = useState<Grant[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | Grant['status']>('all');
  const [state, setState] = useState<'loading' | 'ready' | 'unauthorized' | 'unavailable'>('loading');
  const [error, setError] = useState('');
  const sequence = useRef(0);
  const tokenRef = useRef(accessToken);
  tokenRef.current = accessToken;
  const refreshInventory = () => {
    setItems([]);
    setNextCursor(null);
    setCursor(null);
    setState('loading');
    setError('');
    setRefreshKey(current => current + 1);
  };

  useEffect(() => {
    const requestSequence = ++sequence.current;
    const controller = new AbortController();
    if (!accessToken) {
      setItems([]); setNextCursor(null); setState('unauthorized');
      setError('A verified platform administrator session with recent MFA is required.');
      return () => { sequence.current++; controller.abort(); };
    }
    setState('loading'); setError('');
    const params = new URLSearchParams({ limit: '25' });
    if (cursor) params.set('cursor', cursor);
    void (async () => {
      try {
        const response = await fetch(API + '?' + params.toString(), {
          method: 'GET', credentials: 'omit', cache: 'no-store', redirect: 'error',
          signal: controller.signal,
          headers: { Authorization: 'Bearer ' + accessToken, Accept: 'application/json' },
        });
        if (requestSequence !== sequence.current || tokenRef.current !== accessToken) return;
        if (response.status === 401 || response.status === 403) throw new Error('unauthorized');
        if (!response.ok) throw new Error('unavailable');
        const payload: unknown = await response.json();
        if (!payload || typeof payload !== 'object' || !Array.isArray((payload as GrantPage).items) ||
          ((payload as GrantPage).nextCursor !== null && typeof (payload as GrantPage).nextCursor !== 'string') ||
          (payload as GrantPage).items.length > 100 ||
          (payload as GrantPage).items.some(item => !item || typeof item.actorId !== 'string' ||
            typeof item.permission !== 'string' || !['ACTIVE', 'SUSPENDED', 'REVOKED', 'EXPIRED'].includes(item.status) ||
            typeof item.validFrom !== 'string' || !Number.isFinite(Date.parse(item.validFrom)) ||
            typeof item.validUntil !== 'string' || !Number.isFinite(Date.parse(item.validUntil)) ||
            typeof item.grantedBy !== 'string' || typeof item.grantReference !== 'string')) {
          throw new Error('The grant inventory response failed validation.');
        }
        if (requestSequence !== sequence.current || tokenRef.current !== accessToken) return;
        setItems((payload as GrantPage).items);
        setNextCursor((payload as GrantPage).nextCursor);
        setState('ready');
      } catch (cause) {
        if (controller.signal.aborted || requestSequence !== sequence.current) return;
        setItems([]); setNextCursor(null);
        setState(cause instanceof Error && cause.message === 'unauthorized' ? 'unauthorized' : 'unavailable');
        setError(cause instanceof Error && cause.message === 'unauthorized'
          ? 'Access denied. The platform grant-management permission and recent MFA are required.'
          : 'Platform grant inventory is unavailable. No sample or cached grant records are displayed.');
      }
    })();
    return () => { sequence.current++; controller.abort(); };
  }, [accessToken, cursor, refreshKey]);

  useEffect(() => { setCursor(null); setItems([]); }, [accessToken]);
  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return items.filter(item => (status === 'all' || item.status === status) &&
      [item.actorId, item.permission, item.status, item.grantedBy, item.grantReference]
        .join(' ').toLocaleLowerCase().includes(needle));
  }, [items, query, status]);

  return <section className="mac-panel" aria-labelledby="mac-grant-inventory-title">
    <div className="mac-section-heading">
      <div><h1 id="mac-grant-inventory-title">Platform administrator grant inventory</h1>
        <p className="mac-muted">Read-only, bounded inventory. Reads require a platform grant-management permission and recent MFA; every decision is audited.</p></div>
      <span className="mac-status-pill">{state === 'ready' ? 'VERIFIED API DATA' : state.toUpperCase()}</span>
      <button type="button" onClick={refreshInventory} disabled={!accessToken || state === 'loading'} aria-label="Refresh platform grant inventory">{state === 'loading' ? 'Refreshing…' : 'Refresh inventory'}</button>
    </div>
    {error && <p className="mac-alert mac-error" role="alert">{error}</p>}
    {state === 'loading' && <p className="mac-muted" role="status">Loading platform grants…</p>}
    {state === 'ready' && <>
      <div className="mac-actions" aria-label="Grant inventory filters">
        <label className="mac-muted">Search this page
          <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Permission, administrator or reference" />
        </label>
        <label className="mac-muted">Status
          <select value={status} onChange={event => setStatus(event.target.value as typeof status)}>
            <option value="all">All statuses</option><option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option><option value="REVOKED">Revoked</option><option value="EXPIRED">Expired</option>
          </select>
        </label>
        {(query || status !== 'all') && <button type="button" onClick={() => { setQuery(''); setStatus('all'); }}>Clear filters</button>}
      </div>
      <p className="mac-muted" role="status">Showing {visible.length} of {items.length} verified grants on this page. Filters apply to this page only.</p>
      <div className="mac-dataset-list">
        {visible.map(item => <article className="mac-dataset" key={item.grantReference}>
          <div className="mac-dataset-top"><strong>{item.permission}</strong><span className="mac-status-pill">{item.status}</span></div>
          <p className="mac-muted">Administrator: {item.actorId}</p>
          <p className="mac-muted">Valid: {new Date(item.validFrom).toLocaleString()} – {new Date(item.validUntil).toLocaleString()}</p>
          <p className="mac-muted">Granted by: {item.grantedBy}</p>
          <p className="mac-id">Reference: {item.grantReference}</p>
        </article>)}
        {visible.length === 0 && <p className="mac-muted">No grants match the current page filters.</p>}
      </div>
    </>}
    <div className="mac-actions">
      <button type="button" disabled={state !== 'ready' || !cursor} onClick={() => setCursor(null)}>First page</button>
      <button type="button" disabled={state !== 'ready' || !nextCursor} onClick={() => { if (nextCursor) setCursor(nextCursor); }}>Next page</button>
    </div>
  </section>;
}
