import { useEffect, useMemo, useRef, useState } from "react";
import { isReleasedHistory, type ReleasedSnapshot } from "./released-results-contract.mjs";
import { containsDuplicateSnapshotIds } from "./released-results-pagination.mjs";
import { releasedResultsFilename, releasedResultsToCsv } from "./released-results-export.mjs";
import { discoverReleasedSnapshots, type ReleasedResultsSort } from "./released-results-discovery.mjs";
import { summarizeReleasedResults } from "./released-results-summary.mjs";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;



export default function StudentReleasedResultsWorkspace({ request }: { request: ApiRequest }) {
  const [items, setItems] = useState<ReleasedSnapshot[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [historyQuery, setHistoryQuery] = useState("");
  const [historySort, setHistorySort] = useState<ReleasedResultsSort>("newest");
  const visibleSnapshots = useMemo(() => discoverReleasedSnapshots(items, historyQuery, historySort), [items, historyQuery, historySort]);
  const historySummary = useMemo(() => summarizeReleasedResults(items), [items]);
  const loadSequence = useRef(0);
  const requestInFlight = useRef(false);
  const consumedCursors = useRef(new Set<string>());
  const loadedSnapshotIds = useRef(new Set<string>());

  useEffect(() => () => {
    // Invalidate outstanding tenant-scoped reads before the workspace unmounts.
    loadSequence.current += 1;
    requestInFlight.current = false;
  }, []);
  useEffect(() => {
    const clearHistory = () => {
      loadSequence.current += 1;
      requestInFlight.current = false;
      consumedCursors.current.clear();
      loadedSnapshotIds.current.clear();
      setItems([]);
      setNextCursor(null);
      setHasMore(false);
      setBusy(false);
      setLoaded(false);
      setHistoryQuery("");
      setHistorySort("newest");
      setNotice("");
    };
    const handleTenantChange = () => {
      clearHistory();
      setError("");
      setNotice("Institution changed. Reloading released results for the active institution.");
      void loadResults(false);
    };
    const handleSessionExpired = () => {
      clearHistory();
      setError("Your session has expired. Sign in again to access released academic results.");
    };
    window.addEventListener("ulms:tenant-context-changed", handleTenantChange);
    window.addEventListener("ulms:session-expired", handleSessionExpired);
    return () => {
      loadSequence.current += 1;
      requestInFlight.current = false;
      window.removeEventListener("ulms:tenant-context-changed", handleTenantChange);
      window.removeEventListener("ulms:session-expired", handleSessionExpired);
    };
  }, []);


  function exportResults() {
    if (visibleSnapshots.length === 0) return;
    const blob = new Blob([releasedResultsToCsv(visibleSnapshots)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = releasedResultsFilename();
    anchor.hidden = true;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    // Let the browser finish consuming the download URL before revoking it.
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    setNotice("Exported " + visibleSnapshots.length + " released result snapshot" + (visibleSnapshots.length === 1 ? "." : "s.") + " from the loaded history.");
  }

  async function loadResults(append = false) {
    if (requestInFlight.current && append) return;
    const sequence = append ? loadSequence.current : ++loadSequence.current;
    const cursor = append ? nextCursor : null;
    if (append && (!cursor || consumedCursors.current.has(cursor))) {
      setError("The results history returned a repeated pagination cursor. Reload the history before continuing.");
      return;
    }
    requestInFlight.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    if (!append) {
      consumedCursors.current.clear();
      loadedSnapshotIds.current.clear();
      setItems([]);
      setNextCursor(null);
      setHasMore(false);
      setLoaded(false);
    }
    try {
      const result: unknown = await request<unknown>(
        "/academic/gradebook/me/released-result-history" +
        (cursor ? "?cursor=" + encodeURIComponent(cursor) : "")
      );
      if (sequence !== loadSequence.current) return;
      if (!isReleasedHistory(result)) {
        throw new Error("The student-results response failed validation and was not displayed.");
      }
      if (result.nextCursor && (result.nextCursor === cursor || consumedCursors.current.has(result.nextCursor))) {
        throw new Error("The results history returned a pagination cursor loop. Reload the history before continuing.");
      }
      if (append && containsDuplicateSnapshotIds(loadedSnapshotIds.current, result.items)) {
        throw new Error("The results history returned duplicate snapshots across pages. Reload the history before continuing.");
      }
      for (const snapshot of result.items) loadedSnapshotIds.current.add(snapshot.snapshotId);
      if (cursor) consumedCursors.current.add(cursor);
      setItems(current => append ? [...current, ...result.items] : result.items);
      setNextCursor(result.nextCursor);
      setHasMore(result.hasMore);
      setLoaded(true);
      setNotice(result.items.length === 0
        ? (result.hasMore ? "No released results on this page. More history is available." :
          "No currently released academic results were found.")
        : "Loaded " + result.items.length + " released result snapshot" +
          (result.items.length === 1 ? "." : "s."));
    } catch (cause) {
      if (sequence !== loadSequence.current) return;
      // Fail closed: never retain previously released academic records after an
      // authorization, tenant-context, transport or response-integrity failure.
      setItems([]);
      setNextCursor(null);
      setHasMore(false);
      consumedCursors.current.clear();
      loadedSnapshotIds.current.clear();
      setLoaded(false);
      setError(cause instanceof Error && cause.message === "AUTH"
        ? "Your institution membership or student-results permission could not be verified."
        : cause instanceof Error && cause.message === "API"
          ? "The released-results service is not available for this institution yet. No unverified or draft results are displayed."
          : cause instanceof Error ? cause.message : "Student results could not be loaded.");
    } finally {
      if (sequence === loadSequence.current) {
        requestInFlight.current = false;
        setBusy(false);
      }
    }
  }

  return (
    <div className="workspace-stack" id="student-released-results">
      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">STUDENT SELF-SERVICE</p>
            <h2>My released results</h2>
            <p>Official academic results formally released to your signed-in student identity in the active institution.</p>
          </div>
          <span className="pill green"><i />Official results only</span>
        </div>
        <div className="inline-note">
          Your student record is resolved by the server from your authenticated identity and active tenant membership.
          Draft, unpublished, revoked and superseded results are not displayed. If your account is not linked to a student
          record, contact your institution registrar.
        </div>
        <div className="form-actions">
          <button type="button" className="btn primary" disabled={busy}
            onClick={() => void loadResults(false)}>
            {busy && !loaded ? "Loading…" : loaded ? "Refresh my results" : "Load my released results"}
          </button>
        </div>
      </section>

      {error && <div className="alert" role="alert">{error}
        <div className="form-actions"><button type="button" className="btn secondary" disabled={busy}
          onClick={() => void loadResults(false)}>Retry</button></div>
      </div>}
      {notice && <div className="alert" role="status">{notice}</div>}
      {busy && <div className="panel loading" role="status">Retrieving institutionally released academic records…</div>}
      {loaded && items.length === 0 && !hasMore && !busy && <div className="panel">
        <div className="empty"><span>✓</span><h3>No released results</h3>
          <p>There are no currently released academic result snapshots for your student account.</p></div>
      </div>}
      {items.length > 0 && <>
        <section className="gradebook-metrics" aria-label="Released results summary">
          <article className="panel metric-card"><span>LOADED RELEASE SNAPSHOTS</span><strong>{historySummary.snapshotCount}</strong><small>Official snapshots in the loaded history</small></article>
          <article className="panel metric-card"><span>COURSE OFFERINGS</span><strong>{historySummary.courseOfferingCount}</strong><small>Distinct offerings represented</small></article>
          <article className="panel metric-card"><span>MOST RECENT RELEASE</span><strong>{historySummary.latestReleasedAt ? new Date(historySummary.latestReleasedAt).toLocaleDateString() : "—"}</strong><small>{historySummary.latestReleasedAt ? new Date(historySummary.latestReleasedAt).toLocaleTimeString() : "No release date available"}</small></article>
        </section>
        <section className="panel">
        <div className="panel-head">
          <div><h2>Official released results</h2>
            <p>{visibleSnapshots.length} of {items.length} loaded immutable result snapshots</p></div>
          <div className="result-export-actions no-print"><button type="button" className="btn secondary" onClick={() => window.print()} disabled={visibleSnapshots.length === 0}>Print results</button><button type="button" className="btn secondary" onClick={exportResults} disabled={visibleSnapshots.length === 0}>Export CSV</button></div>
        </div>
        <div className="result-history-filters no-print">
          <label>Search loaded results<input type="search" value={historyQuery} onChange={event => setHistoryQuery(event.target.value)} placeholder="Course offering, grade, scheme or snapshot ID…" aria-controls="released-result-snapshots" /></label>
          <label>Release order<select value={historySort} onChange={event => setHistorySort(event.target.value as ReleasedResultsSort)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></label>
          {(historyQuery || historySort !== "newest") && <button type="button" className="btn secondary" onClick={() => { setHistoryQuery(""); setHistorySort("newest"); }}>Clear filters</button>}
        </div>
        <p className="result-history-scope no-print" role="status" aria-live="polite">Search and export apply to the {items.length} snapshots currently loaded. Use “Load more” to retrieve additional history.</p>
        <div className="print-only result-print-heading"><h1>ULMS · Student released results</h1><p>Personal copy of released result records. This is not an official transcript or certified academic statement.</p><p>Printed {new Date().toLocaleString()}</p></div>
        {visibleSnapshots.length === 0 ? <div className="empty" id="released-result-snapshots"><h3>No matching released results</h3><p>Try a different search term or clear the filters.</p><button type="button" className="btn secondary no-print" onClick={() => { setHistoryQuery(""); setHistorySort("newest"); }}>Clear filters</button></div> : <div className="workspace-stack" id="released-result-snapshots">
          {visibleSnapshots.map(snapshot => <article className="panel result-snapshot" key={snapshot.snapshotId}>
            <div className="panel-head">
              <div><h3>Course offering {snapshot.courseOfferingId.slice(0, 8).toUpperCase()}</h3>
                <p>Released {new Date(snapshot.release.releasedAt).toLocaleString()} · {snapshot.assessmentCount} assessment{snapshot.assessmentCount === 1 ? "" : "s"}</p>
              </div>
              <span className="pill green"><i />Released · v{snapshot.release.releaseVersion}</span>
            </div>
            {snapshot.gradingScheme && <p className="form-hint">Grading scheme: {snapshot.gradingScheme.name} · version {snapshot.gradingScheme.version}</p>}
            <div className="table-scroll"><table>
              <caption>Published result entries</caption>
              <thead><tr><th scope="col">Weighted result</th><th scope="col">Grade</th><th scope="col">Grade point</th></tr></thead>
              <tbody>{snapshot.items.map(result => <tr key={result.enrollmentId}>
                <td>{result.weightedPercentage.toFixed(2)}%</td>
                <td>{result.grade ?? "—"}</td>
                <td>{result.gradePoint === undefined ? "—" : result.gradePoint.toFixed(2)}</td>
              </tr>)}</tbody>
            </table></div>
            <details><summary>Release verification details</summary>
              <p className="form-hint">Snapshot ID: {snapshot.snapshotId}</p>
              <p className="form-hint">Release event: {snapshot.release.releaseEventId}</p>
              <p className="form-hint">Source SHA-256: {snapshot.sourceHash}</p>
            </details>
          </article>)}
        </div>}
        {hasMore && <div className="form-actions">
          <button type="button" className="btn secondary" disabled={busy} onClick={() => void loadResults(true)}>
            {busy ? "Loading…" : "Load more released results"}
          </button>
        </div>}
      </section>
      </>}
    </div>
  );
}


export { StudentReleasedResultsWorkspace };
