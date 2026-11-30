import { useState } from 'react';

type Assessment = {
  assessmentId: string; courseOfferingId: string; name: string; description?: string;
  maxScore: number; weightPercentage: number; dueAt?: string; status: 'DRAFT' | 'OPEN' | 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'PUBLISHED';
  createdAt: string; updatedAt: string;
};
type AssessmentList = { items: Assessment[]; limit: number };
type ResultEntry = { enrollmentId: string; score: number; updatedAt: string };
type CourseResults = { courseOfferingId: string; assessmentCount: number; items: Array<{ enrollmentId: string; weightedPercentage: number }>; limit: number };
function isCourseResults(value: unknown, expectedOfferingId: string): value is CourseResults {
  if (!value || typeof value !== 'object') return false;
  const result = value as Record<string, unknown>;
  return result.courseOfferingId === expectedOfferingId &&
    typeof result.assessmentCount === 'number' && Number.isInteger(result.assessmentCount) &&
    result.assessmentCount > 0 && result.assessmentCount <= 200 &&
    Array.isArray(result.items) && result.items.length <= 200 && result.limit === 200 &&
    result.items.every(item => !!item && typeof item === 'object' &&
      typeof (item as { enrollmentId?: unknown }).enrollmentId === 'string' &&
      UUID.test((item as { enrollmentId: string }).enrollmentId) &&
      typeof (item as { weightedPercentage?: unknown }).weightedPercentage === 'number' &&
      Number.isFinite((item as { weightedPercentage: number }).weightedPercentage) &&
      (item as { weightedPercentage: number }).weightedPercentage >= 0 &&
      (item as { weightedPercentage: number }).weightedPercentage <= 100);
}
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function isAssessment(value: unknown): value is Assessment {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return typeof item.assessmentId === 'string' && UUID.test(item.assessmentId) &&
    typeof item.courseOfferingId === 'string' && UUID.test(item.courseOfferingId) &&
    typeof item.name === 'string' && typeof item.maxScore === 'number' && Number.isFinite(item.maxScore) &&
    typeof item.weightPercentage === 'number' && Number.isFinite(item.weightPercentage) &&
    ['DRAFT', 'OPEN', 'SUBMITTED', 'APPROVED', 'REJECTED', 'PUBLISHED'].includes(String(item.status)) &&
    typeof item.createdAt === 'string' && typeof item.updatedAt === 'string';
}
function isAssessmentList(value: unknown): value is AssessmentList {
  if (!value || typeof value !== 'object') return false;
  const result = value as Record<string, unknown>;
  return Array.isArray(result.items) && result.items.length <= 200 &&
    result.items.every(isAssessment) && result.limit === 200;
}

export function GradebookWorkspace({ accessToken }: { accessToken?: string }) {
  const [tenantId, setTenantId] = useState('');
  const [courseOfferingId, setCourseOfferingId] = useState('');
  const [items, setItems] = useState<Assessment[]>([]);
  const [activeAssessment, setActiveAssessment] = useState<Assessment>();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [maxScore, setMaxScore] = useState('100');
  const [weight, setWeight] = useState('100');
  const [dueAt, setDueAt] = useState('');
  const [enrollmentId, setEnrollmentId] = useState('');
  const [enrollments, setEnrollments] = useState<string[]>([]);
  const [resultEntries, setResultEntries] = useState<ResultEntry[]>([]);
  const [courseResults, setCourseResults] = useState<CourseResults>();
  const [moderationNote, setModerationNote] = useState('');
  const [score, setScore] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const request = async (path: string, method = 'GET', body?: Record<string, unknown>) => {
    if (!accessToken) throw new Error('A verified OIDC session is required.');
    if (!tenantId.trim() || tenantId.trim().length > 128) throw new Error('Enter a valid tenant identifier.');
    const response = await fetch(path, {
      method,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'X-Tenant-ID': tenantId.trim(),
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    if (response.status === 401 || response.status === 403) throw new Error('Access denied. Verify tenant membership and the academic gradebook permission.');
    if (response.status === 503) throw new Error('The academic operation is unavailable because authorization or audit evidence could not be verified.');
    if (!response.ok) {
      const result = await response.json().catch(() => null) as { message?: unknown } | null;
      throw new Error(typeof result?.message === 'string' ? result.message : `Academic gradebook request failed (${response.status}).`);
    }
    return response.json() as Promise<unknown>;
  };

  const loadAssessments = async () => {
    setBusy(true); setError(''); setNotice(''); setItems([]); setActiveAssessment(undefined);
    try {
      if (!UUID.test(courseOfferingId.trim())) throw new Error('Enter a valid course-offering identifier.');
      const result = await request(`/api/academic/gradebook/offerings/${encodeURIComponent(courseOfferingId.trim())}/assessments`);
      if (!isAssessmentList(result)) throw new Error('The gradebook API returned an invalid assessment list.');
      setItems(result.items);
      setNotice(`Loaded ${result.items.length} assessment(s). Draft and open states are shown exactly as stored.`);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to load assessments.'); }
    finally { setBusy(false); }
  };

  const loadRoster = async () => {
    setBusy(true); setError(''); setNotice(''); setEnrollments([]);
    try {
      if (!UUID.test(courseOfferingId.trim())) throw new Error('Enter a valid course-offering identifier.');
      const result = await request('/api/academic/gradebook/offerings/' + encodeURIComponent(courseOfferingId.trim()) + '/enrollments');
      if (!result || typeof result !== 'object' || !Array.isArray((result as {items?:unknown}).items) ||
          (result as {items:unknown[]}).items.length > 200 ||
          (result as {items:unknown[]}).items.some(item => !item || typeof item !== 'object' ||
            typeof (item as {enrollmentId?:unknown}).enrollmentId !== 'string' ||
            !UUID.test((item as {enrollmentId:string}).enrollmentId) ) ||
          (result as {limit?:unknown}).limit !== 200) throw new Error('The gradebook API returned an invalid enrolment roster.');
      const ids=(result as {items:Array<{enrollmentId:string}>}).items.map(item=>item.enrollmentId);
      setEnrollments(ids);
      setNotice('Loaded ' + ids.length + ' active enrolment(s) for this course offering.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to load the enrolment roster.'); }
    finally { setBusy(false); }
  };


  const loadCourseResults = async () => {
    setBusy(true); setError(''); setNotice(''); setCourseResults(undefined);
    try {
      const offeringId = courseOfferingId.trim();
      if (!UUID.test(offeringId)) throw new Error('Enter a valid course-offering identifier.');
      const result = await request('/api/academic/gradebook/offerings/' + encodeURIComponent(offeringId) + '/results');
      if (!isCourseResults(result, offeringId)) throw new Error('The gradebook API returned invalid weighted course results.');
      setCourseResults(result);
      setNotice('Calculated weighted results for ' + result.items.length + ' active enrolment(s) from ' + result.assessmentCount + ' published assessment(s).');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to calculate course results.'); }
    finally { setBusy(false); }
  };

  const createAssessment = async () => {
    setBusy(true); setError(''); setNotice('');
    try {
      if (!name.trim()) throw new Error('Enter an assessment name.');
      const result = await request(`/api/academic/gradebook/offerings/${encodeURIComponent(courseOfferingId.trim())}/assessments`, 'POST', {
        name: name.trim(), description: description.trim(), maxScore: Number(maxScore),
        weightPercentage: Number(weight), ...(dueAt ? { dueAt: new Date(dueAt).toISOString() } : {}),
      });
      if (!isAssessment(result)) throw new Error('The gradebook API returned an invalid assessment.');
      setName(''); setDescription(''); setDueAt('');
      await loadAssessments();
      setNotice('Assessment saved as DRAFT. It is not available for score entry until an authorized user opens it.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to create assessment.'); }
    finally { setBusy(false); }
  };

  const openAssessment = async (assessment: Assessment) => {
    setBusy(true); setError(''); setNotice('');
    try {
      await request(`/api/academic/gradebook/offerings/${encodeURIComponent(courseOfferingId.trim())}/assessments/${encodeURIComponent(assessment.assessmentId)}/open`, 'POST');
      await loadAssessments();
      setNotice('Assessment opened. Draft score entry is now available to users with the required permission.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to open assessment.'); }
    finally { setBusy(false); }
  };

  const loadEntries = async (assessment: Assessment) => {
    setBusy(true); setError(''); setNotice(''); setResultEntries([]); setActiveAssessment(assessment);
    try {
      const result = await request('/api/academic/gradebook/offerings/' + encodeURIComponent(courseOfferingId.trim()) +
        '/assessments/' + encodeURIComponent(assessment.assessmentId) + '/entries');
      if (!result || typeof result !== 'object' || !Array.isArray((result as {items?:unknown}).items) ||
          (result as {items:unknown[]}).items.length > 200 ||
          (result as {items:unknown[]}).items.some(item => !item || typeof item !== 'object' ||
            typeof (item as {enrollmentId?:unknown}).enrollmentId !== 'string' ||
            !UUID.test((item as {enrollmentId:string}).enrollmentId) ||
            typeof (item as {score?:unknown}).score !== 'number' || !Number.isFinite((item as {score:number}).score) ||
            typeof (item as {updatedAt?:unknown}).updatedAt !== 'string') ||
          (result as {limit?:unknown}).limit !== 200) throw new Error('The gradebook API returned invalid result entries.');
      const entries=(result as {items:ResultEntry[]}).items;
      setResultEntries(entries);
      setNotice('Loaded ' + entries.length + ' result entry record(s).');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to load result entries.'); }
    finally { setBusy(false); }
  };

  const submitAssessment = async (assessment: Assessment) => {
    setBusy(true); setError(''); setNotice('');
    try {
      await request('/api/academic/gradebook/offerings/' + encodeURIComponent(courseOfferingId.trim()) +
        '/assessments/' + encodeURIComponent(assessment.assessmentId) + '/submit', 'POST');
      await loadAssessments();
      setNotice('Assessment submitted for independent moderation. Draft score editing is locked.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to submit assessment.'); }
    finally { setBusy(false); }
  };

  const moderateAssessment = async (decision: 'APPROVE' | 'REJECT') => {
    if (!activeAssessment) return;
    setBusy(true); setError(''); setNotice('');
    try {
      await request('/api/academic/gradebook/offerings/' + encodeURIComponent(courseOfferingId.trim()) +
        '/assessments/' + encodeURIComponent(activeAssessment.assessmentId) + '/moderate', 'POST',
        { decision, ...(moderationNote.trim() ? { note: moderationNote.trim() } : {}) });
      await loadAssessments();
      setModerationNote('');
      setNotice(decision === 'APPROVE' ? 'Assessment independently approved. Publication is a separate permission-controlled action.' : 'Assessment rejected with the moderation reason recorded. An authorized user may reopen it for revision.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to moderate assessment.'); }
    finally { setBusy(false); }
  };

  const publishAssessment = async (assessment: Assessment) => {
    setBusy(true); setError(''); setNotice('');
    try {
      await request('/api/academic/gradebook/offerings/' + encodeURIComponent(courseOfferingId.trim()) +
        '/assessments/' + encodeURIComponent(assessment.assessmentId) + '/publish', 'POST');
      await loadAssessments();
      setNotice('Results published after independent approval.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to publish results.'); }
    finally { setBusy(false); }
  };

  const reopenAssessment = async (assessment: Assessment) => {
    setBusy(true); setError(''); setNotice('');
    try {
      await request('/api/academic/gradebook/offerings/' + encodeURIComponent(courseOfferingId.trim()) +
        '/assessments/' + encodeURIComponent(assessment.assessmentId) + '/reopen', 'POST');
      await loadAssessments();
      setNotice('Rejected assessment reopened for authorized revision.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to reopen assessment.'); }
    finally { setBusy(false); }
  };

  const saveDraftScore = async () => {
    if (!activeAssessment) return;
    setBusy(true); setError(''); setNotice('');
    try {
      if (!UUID.test(enrollmentId.trim())) throw new Error('Enter a valid enrolment identifier.');
      if (score.trim() === '' || !Number.isFinite(Number(score)) || Number(score) < 0) throw new Error('Enter a valid non-negative score.');
      await request(`/api/academic/gradebook/offerings/${encodeURIComponent(courseOfferingId.trim())}/assessments/${encodeURIComponent(activeAssessment.assessmentId)}/enrollments/${encodeURIComponent(enrollmentId.trim())}/score`, 'PUT', { score: Number(score) });
      setNotice('Draft score saved and audited. It is not a published result.');
      setScore('');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to save draft score.'); }
    finally { setBusy(false); }
  };

  return (
    <main className="mac-shell">
      <header className="mac-header">
        <div><p className="eyebrow">ULMS · Academic workspace</p><h1>Grade entry and assessment</h1>
          <p className="mac-muted">Configure course assessments and record draft marks within a verified tenant and course offering.</p></div>
        <button type="button" onClick={() => void loadAssessments()} disabled={busy || !accessToken}>Refresh gradebook</button>
      </header>
      {!accessToken && <div className="mac-alert" role="status">Sign in with the institution identity provider before accessing the gradebook.</div>}
      {error && <div className="mac-alert mac-error" role="alert">{error}</div>}
      {notice && <div className="mac-alert" role="status">{notice}</div>}
      <section className="mac-panel" aria-labelledby="gradebook-scope-title">
        <h2 id="gradebook-scope-title">Academic scope</h2>
        <p className="mac-muted">The tenant selector is verified by the API against your active membership. The course offering is resolved from the trusted institutional resource registry.</p>
        <label className="mac-field">Tenant identifier<input value={tenantId} onChange={event => { setTenantId(event.target.value); setItems([]); setEnrollments([]); setResultEntries([]); setCourseResults(undefined); setActiveAssessment(undefined); }} maxLength={128} autoComplete="off" /></label>
        <label className="mac-field">Course-offering identifier<input value={courseOfferingId} onChange={event => { setCourseOfferingId(event.target.value); setCourseResults(undefined); }} maxLength={36} autoComplete="off" /></label>
        <div className="mac-actions"><button type="button" onClick={() => void loadAssessments()} disabled={busy || !accessToken}>Load assessments</button><button type="button" onClick={() => void loadCourseResults()} disabled={busy || !accessToken}>Calculate weighted course results</button></div>
      </section>
      {courseOfferingId && <section className="mac-panel" aria-labelledby="gradebook-roster-title">
        <div className="mac-section-heading"><div><h2 id="gradebook-roster-title">Active course roster</h2><p className="mac-muted">Only active enrolments linked to this course offering are returned.</p></div>
          <button type="button" disabled={busy || !accessToken} onClick={() => void loadRoster()}>Load roster</button></div>
        {enrollments.length > 0 ? <div className="mac-dataset-list">{enrollments.map(id => <article className="mac-dataset" key={id}>
          <div className="mac-dataset-top"><h3>Enrolment</h3><span className="mac-id">{id}</span></div>
          {activeAssessment?.status === 'OPEN' && <button type="button" disabled={busy} onClick={() => setEnrollmentId(id)}>Select for draft score</button>}
        </article>)}</div> : <p className="mac-muted">Roster not loaded or no active enrolments were returned.</p>}
      </section>}
      {courseResults && <section className="mac-panel" aria-labelledby="course-results-title">
        <div className="mac-section-heading"><div><h2 id="course-results-title">Weighted course results</h2><p className="mac-muted">Calculated from {courseResults.assessmentCount} published assessment(s). Results are shown by enrolment ID because no verified student identity projection is available.</p></div><span className="mac-count">{courseResults.items.length} enrolments</span></div>
        {courseResults.items.length > 0
          ? <table className="mac-results-table"><thead><tr><th>Enrolment ID</th><th>Weighted result</th></tr></thead><tbody>
              {courseResults.items.map(item => <tr key={item.enrollmentId}><td>{item.enrollmentId}</td><td>{item.weightedPercentage.toFixed(2)}%</td></tr>)}
            </tbody></table>
          : <p className="mac-muted">No active enrolments were returned.</p>}
      </section>}
      {items.length > 0 && <section className="mac-panel" aria-labelledby="gradebook-assessments-title">
        <div className="mac-section-heading"><div><h2 id="gradebook-assessments-title">Assessments</h2><p className="mac-muted">Maximum 200 items. Status labels are explicit and are not represented by colour alone.</p></div><span className="mac-count">{items.length} assessments</span></div>
        <div className="mac-dataset-list">
          {items.map(item => <article className="mac-dataset" key={item.assessmentId}>
            <div className="mac-dataset-top"><div><h3>{item.name}</h3><p className="mac-muted">{item.weightPercentage}% weight · Maximum {item.maxScore}</p></div><span className="mac-status-pill">{item.status}</span></div>
            {item.description && <p className="mac-muted">{item.description}</p>}
            {item.dueAt && <p className="mac-id">Due: {new Date(item.dueAt).toLocaleString()}</p>}
            <p className="mac-id">Assessment ID: {item.assessmentId}</p>
            <div className="mac-actions">
              {item.status === 'DRAFT' && <button type="button" disabled={busy} onClick={() => void openAssessment(item)}>Open assessment</button>}
              {item.status === 'OPEN' && <button type="button" disabled={busy} onClick={() => setActiveAssessment(item)}>Enter draft score</button>}
              {item.status === 'OPEN' && <button type="button" disabled={busy} onClick={() => void submitAssessment(item)}>Submit for moderation</button>}
              {item.status === 'SUBMITTED' && <button type="button" disabled={busy} onClick={() => void loadEntries(item)}>Review results</button>}
              {item.status === 'APPROVED' && <button type="button" disabled={busy} onClick={() => void publishAssessment(item)}>Publish results</button>}
              {item.status === 'REJECTED' && <button type="button" disabled={busy} onClick={() => void reopenAssessment(item)}>Reopen for revision</button>}
              {item.status === 'PUBLISHED' && <button type="button" disabled={busy} onClick={() => void loadEntries(item)}>View published results</button>}

            </div>
          </article>)}
        </div>
      </section>}
      {items.length === 0 && courseOfferingId && <section className="mac-panel"><h2>Assessment setup</h2><p className="mac-muted">No assessment list is loaded yet, or the selected course offering has no assessments. Load the gradebook to verify.</p></section>}
      {courseOfferingId && <section className="mac-panel" aria-labelledby="gradebook-create-title">
        <h2 id="gradebook-create-title">Create assessment</h2>
        <p className="mac-muted">New assessments begin in DRAFT. The complete assessment weight must total exactly 100% before an assessment can be opened.</p>
        <label className="mac-field">Assessment name<input value={name} onChange={event => setName(event.target.value)} maxLength={160} /></label>
        <label className="mac-field">Description<input value={description} onChange={event => setDescription(event.target.value)} maxLength={2000} /></label>
        <div className="mac-form-grid">
          <label className="mac-field">Maximum score<input type="number" min="0.000001" step="any" value={maxScore} onChange={event => setMaxScore(event.target.value)} /></label>
          <label className="mac-field">Weight (%)<input type="number" min="0" max="100" step="any" value={weight} onChange={event => setWeight(event.target.value)} /></label>
          <label className="mac-field">Due date<input type="datetime-local" value={dueAt} onChange={event => setDueAt(event.target.value)} /></label>
        </div>
        <button type="button" disabled={busy || !accessToken} onClick={() => void createAssessment()}>Save assessment draft</button>
      </section>}
      {activeAssessment && ['SUBMITTED','APPROVED','PUBLISHED'].includes(activeAssessment.status) && <section className="mac-panel" aria-labelledby="gradebook-review-title">
        <h2 id="gradebook-review-title">Assessment review and results</h2>
        <p className="mac-muted">{activeAssessment.name} · Status {activeAssessment.status}. Result access and moderation are permission-checked by the API.</p>
        <button type="button" disabled={busy} onClick={() => void loadEntries(activeAssessment)}>Load result entries</button>
        {resultEntries.length > 0 && <table className="mac-results-table"><thead><tr><th>Enrolment ID</th><th>Score</th><th>Last updated</th></tr></thead><tbody>{resultEntries.map(entry => <tr key={entry.enrollmentId}><td>{entry.enrollmentId}</td><td>{entry.score}</td><td>{new Date(entry.updatedAt).toLocaleString()}</td></tr>)}</tbody></table>}
        {activeAssessment.status === 'SUBMITTED' && <>
          <label className="mac-field">Moderation note (required for rejection)<input value={moderationNote} onChange={event => setModerationNote(event.target.value)} maxLength={2000}/></label>
          <div className="mac-actions"><button type="button" disabled={busy} onClick={() => void moderateAssessment('APPROVE')}>Approve independently</button><button type="button" className="mac-danger" disabled={busy || !moderationNote.trim()} onClick={() => void moderateAssessment('REJECT')}>Reject with reason</button></div>
        </>}
      </section>}
      {activeAssessment && activeAssessment.status === 'OPEN' && <section className="mac-panel" aria-labelledby="gradebook-entry-title">
        <div className="mac-section-heading"><div><h2 id="gradebook-entry-title">Draft score entry</h2><p className="mac-muted">{activeAssessment.name} · Maximum {activeAssessment.maxScore}</p></div><button type="button" onClick={() => setActiveAssessment(undefined)}>Close</button></div>
        <p className="mac-muted">Select an enrolment from the active course roster above. The API independently verifies that the active enrolment belongs to this course offering.</p>
        <label className="mac-field">Enrolment identifier<input value={enrollmentId} readOnly maxLength={36} autoComplete="off" /></label>
        <label className="mac-field">Score<input type="number" min="0" max={activeAssessment.maxScore} step="any" value={score} onChange={event => setScore(event.target.value)} /></label>
        <button type="button" disabled={busy || !accessToken} onClick={() => void saveDraftScore()}>Save draft score</button>
      </section>}
      <p className="mac-footnote">Draft marks are not approved or published results. Moderation, independent approval, result calculation, transcript generation and the student-facing released-results view remain separate delivery steps. All gradebook actions are tenant-scoped, permission-checked and audited.</p>
    </main>
  );
}
