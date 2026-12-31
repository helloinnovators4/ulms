import { useLayoutEffect, useRef, useState } from 'react';
import { DataTable, FeedbackPanel, FormField, PageHeader, SectionCard, StatusBadge } from './ui/Primitives';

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

  useLayoutEffect(() => {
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
    <main id="student-released-results" className="mac-shell">
      <PageHeader
        eyebrow="Student self-service"
        title="My released results"
        description="View only results formally released by your institution. Your student identity is resolved from your signed-in account and selected tenant membership."
        status={<StatusBadge variant="info">Official results only</StatusBadge>}
      />
      <SectionCard title="Institution access" description="Select the institution membership whose released results you are authorized to view.">
        {!accessToken && <FeedbackPanel kind="denied" title="Sign-in required" message="Sign in with the institution identity provider to view your released results." />}
        <FormField id="student-results-tenant" label="Tenant identifier" hint="Use the tenant identifier provided by your institution.">
          <input value={tenantId} onChange={event => changeTenant(event.target.value)} maxLength={128} autoComplete="off" placeholder="Enter your institution tenant ID" />
        </FormField>
        <div className="mac-actions">
          <button type="button" disabled={busy || !accessToken || !tenantId.trim()} onClick={() => void loadResults(false)}>Load my released results</button>
        </div>
        <p className="mac-footnote">Draft, unpublished, revoked and superseded results are not shown. If your account has not been linked to an institutional student record, contact your registrar.</p>
      </SectionCard>
      {error && <FeedbackPanel kind="error" title="Results unavailable" message={error} />}
      {notice && <FeedbackPanel kind="info" title="Results update" message={notice} />}
      {(items.length > 0 || hasMore) && (
        <SectionCard title="Official released results" description="Each entry is an immutable result snapshot with a verified institutional release decision."
          actions={<StatusBadge variant="success">{items.length} snapshot{items.length === 1 ? "" : "s"}</StatusBadge>}>
          <div className="ulms-result-snapshots">
            {items.map(snapshot => (
              <SectionCard key={snapshot.snapshotId} title={"Course offering " + snapshot.courseOfferingId.slice(0, 8).toUpperCase()}
                description={"Released " + new Date(snapshot.release.releasedAt).toLocaleString() + " · " + snapshot.assessmentCount + " assessment" + (snapshot.assessmentCount === 1 ? "" : "s")}
                actions={<StatusBadge variant="success">RELEASED · v{snapshot.release.releaseVersion}</StatusBadge>}>
                {snapshot.gradingScheme && <p className="mac-muted">Grading scheme: {snapshot.gradingScheme.name} · version {snapshot.gradingScheme.version}</p>}
                <DataTable
                  caption="Published result entries"
                  columns={[
                    { key: "percentage", header: "Weighted result", render: result => result.weightedPercentage.toFixed(2) + "%", align: "right" },
                    { key: "grade", header: "Grade", render: result => result.grade ?? "—" },
                    { key: "grade-point", header: "Grade point", render: result => result.gradePoint === undefined ? "—" : result.gradePoint.toFixed(2), align: "right" },
                  ]}
                  rows={snapshot.items}
                  rowKey={result => result.enrollmentId}
                />
                <details>
                  <summary>Release verification details</summary>
                  <p className="mac-id">Snapshot ID: {snapshot.snapshotId}</p>
                  <p className="mac-id">Release event: {snapshot.release.releaseEventId}</p>
                  <p className="mac-id">Source SHA-256: {snapshot.sourceHash}</p>
                </details>
              </SectionCard>
            ))}
          </div>
          {hasMore && <div className="mac-actions"><button type="button" disabled={busy || !accessToken} onClick={() => void loadResults(true)}>Load more released results</button></div>}
        </SectionCard>
      )}
      {busy && <FeedbackPanel kind="loading" title="Loading released results" message="Retrieving institutionally released academic records." />}
    </main>
  );
}


export default StudentReleasedResultsWorkspace;
