import { useEffect, useRef, useState } from 'react';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type ReleasedResult = { enrollmentId: string; weightedPercentage: number; grade?: string; gradePoint?: number };
type ReleasedSnapshot = {
  snapshotId: string;
  courseOfferingId: string;
  assessmentIds: string[];
  assessmentCount: number;
  gradingScheme: { gradingSchemeId: string; version: number; name: string } | null;
  items: ReleasedResult[];
  createdAt: string;
  sourceHash: string;
  release: { releaseEventId: string; releaseVersion: number; releasedAt: string };
};
type ReleasedHistory = { items: ReleasedSnapshot[]; limit: 100; hasMore: boolean; nextCursor: string | null };

function isReleasedHistory(value: unknown): value is ReleasedHistory {
  if (!value || typeof value !== 'object') return false;
  const page = value as Record<string, unknown>;
  if (page.limit !== 100 || typeof page.hasMore !== 'boolean' ||
      (page.nextCursor !== null && (typeof page.nextCursor !== 'string' || !UUID.test(page.nextCursor))) ||
      page.hasMore !== (page.nextCursor !== null) || !Array.isArray(page.items) || page.items.length > 100) return false;
  const items = page.items as unknown[];
  return items.every(raw => {
    if (!raw || typeof raw !== 'object') return false;
    const item = raw as Record<string, unknown>;
    if (typeof item.snapshotId !== 'string' || !UUID.test(item.snapshotId) ||
        typeof item.courseOfferingId !== 'string' || !UUID.test(item.courseOfferingId) ||
        !Array.isArray(item.assessmentIds) || item.assessmentIds.length > 200 ||
        !item.assessmentIds.every(id => typeof id === 'string' && UUID.test(id)) ||
        typeof item.assessmentCount !== 'number' || !Number.isInteger(item.assessmentCount) ||
        item.assessmentCount !== item.assessmentIds.length ||
        typeof item.createdAt !== 'string' || !Number.isFinite(Date.parse(item.createdAt)) ||
        typeof item.sourceHash !== 'string' || !/^[a-f0-9]{64}$/.test(item.sourceHash) ||
        !Array.isArray(item.items) || item.items.length < 1 || item.items.length > 200 ||
        'studentResourceId' in item || !item.release || typeof item.release !== 'object') return false;
    if (item.gradingScheme !== null) {
      if (!item.gradingScheme || typeof item.gradingScheme !== 'object') return false;
      const scheme = item.gradingScheme as Record<string, unknown>;
      if (typeof scheme.gradingSchemeId !== 'string' || !UUID.test(scheme.gradingSchemeId) ||
          typeof scheme.version !== 'number' || !Number.isInteger(scheme.version) || scheme.version < 1 ||
          typeof scheme.name !== 'string' || !scheme.name.trim()) return false;
    }
    const release = item.release as Record<string, unknown>;
    if (typeof release.releaseEventId !== 'string' || !UUID.test(release.releaseEventId) ||
        typeof release.releaseVersion !== 'number' || !Number.isInteger(release.releaseVersion) || release.releaseVersion < 1 ||
        typeof release.releasedAt !== 'string' || !Number.isFinite(Date.parse(release.releasedAt))) return false;
    return item.items.every(rawResult => {
      if (!rawResult || typeof rawResult !== 'object') return false;
      const result = rawResult as Record<string, unknown>;
      return typeof result.enrollmentId === 'string' && UUID.test(result.enrollmentId) &&
        typeof result.weightedPercentage === 'number' && Number.isFinite(result.weightedPercentage) &&
        result.weightedPercentage >= 0 && result.weightedPercentage <= 100 &&
        (result.grade === undefined || (typeof result.grade === 'string' && !!result.grade.trim() && result.grade.length <= 16)) &&
        (result.gradePoint === undefined || (typeof result.gradePoint === 'number' && Number.isFinite(result.gradePoint) && result.gradePoint >= 0 && result.gradePoint <= 10)) &&
        !('studentResourceId' in result);
    });
  }) && new Set(items.map(item => (item as { snapshotId: string }).snapshotId)).size === items.length;
}

export function StudentReleasedResultsWorkspace({ accessToken }: { accessToken?: string }) {
  const [tenantId, setTenantId] = useState('');
  const [items, setItems] = useState<ReleasedSnapshot[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const requestSequence = useRef(0);
  const scope = useRef({ tenantId: '', accessToken });
  const previousToken = useRef(accessToken);

  useEffect(() => {
    const tokenChanged = previousToken.current !== accessToken;
    previousToken.current = accessToken;
    scope.current = { tenantId: tenantId.trim(), accessToken };
    if (tokenChanged) {
      requestSequence.current += 1;
      setItems([]);
      setNextCursor(null);
      setHasMore(false);
      setError('');
      setNotice('');
      setBusy(false);
    }
  }, [tenantId, accessToken]);

  const changeTenant = (value: string) => {
    requestSequence.current += 1;
    scope.current = { tenantId: value.trim(), accessToken };
    setTenantId(value);
    setItems([]);
    setNextCursor(null);
    setHasMore(false);
    setError('');
    setNotice('');
    setBusy(false);
  };

  const loadResults = async (append = false) => {
    if (!accessToken) { setError('Sign in with the institution identity provider to view your released results.'); return; }
    const selectedTenant = tenantId.trim();
    if (!selectedTenant || selectedTenant.length > 128) { setError('Enter a valid tenant identifier.'); return; }
    const cursor = append ? nextCursor : null;
    if (append && !cursor) return;
    const sequence = ++requestSequence.current;
    const selectedToken = accessToken;
    setBusy(true);
    setError('');
    setNotice('');
    if (!append) { setItems([]); setNextCursor(null); setHasMore(false); }
    try {
      const response = await fetch('/api/academic/gradebook/me/released-result-history' +
        (cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''), {
        headers: {
          Authorization: `Bearer ${selectedToken}`,
          'X-Tenant-ID': selectedTenant,
          Accept: 'application/json',
        },
      });
      if (response.status === 401 || response.status === 403) {
        throw new Error('Your institution membership or student-results permission could not be verified.');
      }
      if (response.status === 404) {
        throw new Error('No active student identity is linked to this tenant membership. Contact your institution registrar.');
      }
      if (response.status === 503) {
        throw new Error('Student results are temporarily unavailable because identity, authorization, audit or release evidence could not be verified.');
      }
      if (!response.ok) throw new Error(`Student results could not be loaded (${response.status}).`);
      const result: unknown = await response.json();
      if (!isReleasedHistory(result)) throw new Error('The student-results response failed validation and was not displayed.');
      if (requestSequence.current !== sequence || scope.current.tenantId !== selectedTenant ||
          scope.current.accessToken !== selectedToken) return;
      setItems(current => {
        const combined = append ? [...current, ...result.items] : result.items;
        const seen = new Set<string>();
        return combined.filter(item => !seen.has(item.snapshotId) && !!seen.add(item.snapshotId));
      });
      setNextCursor(result.nextCursor);
      setHasMore(result.hasMore);
      setNotice(result.items.length === 0
        ? (result.hasMore ? 'No released results on this page. More history is available.' : 'No currently released academic results were found.')
        : `Loaded ${result.items.length} released result snapshot${result.items.length === 1 ? '' : 's'}.`);
    } catch (cause) {
      if (requestSequence.current === sequence && scope.current.tenantId === selectedTenant &&
          scope.current.accessToken === selectedToken) {
        setError(cause instanceof Error ? cause.message : 'Student results could not be loaded.');
      }
    } finally {
      if (requestSequence.current === sequence) setBusy(false);
    }
  };

  return (
    <main className="mac-shell" aria-labelledby="student-results-title">
      <header className="mac-header">
        <div>
          <p className="mac-eyebrow">STUDENT SELF-SERVICE</p>
          <h1 id="student-results-title">My released results</h1>
          <p className="mac-muted">View only results formally released by your institution. Your student identity is resolved from your signed-in account and selected tenant membership.</p>
        </div>
      </header>
      <section className="mac-panel" aria-labelledby="student-results-access-title">
        <h2 id="student-results-access-title">Institution access</h2>
        {!accessToken && <p className="mac-muted" role="status">Sign in with the institution identity provider to view your released results.</p>}
        <label className="mac-field">Tenant identifier
          <input value={tenantId} onChange={event => changeTenant(event.target.value)} maxLength={128} autoComplete="off" placeholder="Enter your institution tenant ID" />
        </label>
        <div className="mac-actions">
          <button type="button" disabled={busy || !accessToken || !tenantId.trim()} onClick={() => void loadResults(false)}>Load my released results</button>
        </div>
        <p className="mac-footnote">Draft, unpublished, revoked and superseded results are not shown. If your account has not been linked to an institutional student record, contact your registrar.</p>
      </section>
      {error && <div className="mac-alert mac-error" role="alert">{error}</div>}
      {notice && <div className="mac-alert" role="status" aria-live="polite">{notice}</div>}
      {(items.length > 0 || hasMore) && <section className="mac-panel" aria-labelledby="student-results-list-title">
        <div className="mac-section-heading">
          <div><h2 id="student-results-list-title">Official released results</h2><p className="mac-muted">Each entry is an immutable result snapshot with a verified institutional release decision.</p></div>
          <span className="mac-status-pill">{items.length} snapshot{items.length === 1 ? '' : 's'}</span>
        </div>
        <div className="mac-dataset-list">
          {items.map(snapshot => (
            <article className="mac-dataset" key={snapshot.snapshotId}>
              <div className="mac-dataset-top">
                <h3>Course offering {snapshot.courseOfferingId.slice(0, 8).toUpperCase()}</h3>
                <span className="mac-status-pill">RELEASED · v{snapshot.release.releaseVersion}</span>
              </div>
              <p className="mac-muted">Released {new Date(snapshot.release.releasedAt).toLocaleString()} · {snapshot.assessmentCount} assessment{snapshot.assessmentCount === 1 ? '' : 's'}</p>
              {snapshot.gradingScheme && <p className="mac-muted">Grading scheme: {snapshot.gradingScheme.name} · version {snapshot.gradingScheme.version}</p>}
              <div className="mac-student-result-grid">
                {snapshot.items.map((result, index) => (
                  <div className="mac-student-result-metric" key={result.enrollmentId}>
                    <span>Result {index + 1}</span>
                    <strong>{result.weightedPercentage.toFixed(2)}%</strong>
                    {result.grade && <span>Grade {result.grade}</span>}
                    {result.gradePoint !== undefined && <span>Grade point {result.gradePoint.toFixed(2)}</span>}
                  </div>
                ))}
              </div>
              <details>
                <summary>Release verification details</summary>
                <p className="mac-id">Snapshot ID: {snapshot.snapshotId}</p>
                <p className="mac-id">Release event: {snapshot.release.releaseEventId}</p>
                <p className="mac-id">Source SHA-256: {snapshot.sourceHash}</p>
              </details>
            </article>
          ))}
        </div>
        {hasMore && <div className="mac-actions"><button type="button" disabled={busy || !accessToken} onClick={() => void loadResults(true)}>Load more released results</button></div>}
      </section>}
      {busy && <p role="status" aria-live="polite" className="mac-muted">Loading your released academic results…</p>}
    </main>
  );
}
