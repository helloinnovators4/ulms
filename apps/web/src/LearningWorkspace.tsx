import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { isLearningAssignment, isLearningAssignmentList, isLearningCourseSpaceList, isLearningSubmission, isLearningSubmissionList, type LearningAssignment, type LearningCourseSpace, type LearningSubmission } from "./learning-contract.mjs";
import { isAssignmentPastDue } from "./learning-deadline.mjs";
import { learningOfferingLabel, parseActiveLearningOfferings } from "./learning-offerings.mjs";
import type { AcademicCourseOffering } from "./course-offering-contract.mjs";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;

export default function LearningWorkspace({ request }: { request: ApiRequest }) {
  const assignmentLoadSequence = useRef(0);
  const courseSpaceLoadSequence = useRef(0);
  const instructorAssignmentLoadSequence = useRef(0);
  const instructorOfferingContextSequence = useRef(0);
  const submissionLoadSequence = useRef(0);
  const submissionMutationSequence = useRef(0);
  const offeringLoadSequence = useRef(0);
  const [courseOfferings, setCourseOfferings] = useState<AcademicCourseOffering[]>([]);
  const [offeringState, setOfferingState] = useState<"loading" | "ready" | "unauthorized" | "unavailable">("loading");
  const [items, setItems] = useState<LearningAssignment[]>([]);
  const [courseSpaces, setCourseSpaces] = useState<LearningCourseSpace[]>([]);
  const [courseSpacesState, setCourseSpacesState] = useState<"loading" | "ready" | "unavailable">("loading");
  const [courseSpacesMessage, setCourseSpacesMessage] = useState("");
  const [selectedCourseOfferingId, setSelectedCourseOfferingId] = useState("");
  const [studentAssignmentSearch, setStudentAssignmentSearch] = useState("");
  const [courseOfferingId, setCourseOfferingId] = useState("");
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [selected, setSelected] = useState("");
  const [submissions, setSubmissions] = useState<LearningSubmission[]>([]);
  const [instructorAssignments, setInstructorAssignments] = useState<LearningAssignment[]>([]);
  const [response, setResponse] = useState("");
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"loading" | "ready" | "unavailable">("loading");

  const loadCourseOfferings = useCallback(async () => {
    const sequence = ++offeringLoadSequence.current;
    setOfferingState("loading");
    try {
      const result: unknown = await request("/academic/course-offerings?status=active&limit=100");
      if (sequence !== offeringLoadSequence.current) return;
      const parsed = parseActiveLearningOfferings(result);
      if (!parsed.valid) throw new Error("The course offering response failed tenant-scope validation.");
      setCourseOfferings(parsed.items);
      setOfferingState("ready");
    } catch (error) {
      if (sequence !== offeringLoadSequence.current) return;
      setCourseOfferings([]);
      setOfferingState(error instanceof Error && error.message === "AUTH" ? "unauthorized" : "unavailable");
    }
  }, [request]);

  const load = useCallback(async () => {
    const sequence = ++assignmentLoadSequence.current;
    setState("loading");
    setMessage("");
    try {
      const result: unknown = await request("/learning/assignments/me");
      if (sequence !== assignmentLoadSequence.current) return;
      if (!isLearningAssignmentList(result)) throw new Error("The learning API returned an invalid assignment list.");
      setItems(result.items);
      setState("ready");
    } catch (error) {
      if (sequence !== assignmentLoadSequence.current) return;
      setItems([]);
      setState("unavailable");
      setMessage(error instanceof Error && error.message === "AUTH"
        ? "Student assignment access is not enabled for this account."
        : "Student assignments are unavailable; no unverified empty result is assumed.");
    }
  }, [request]);

  const loadCourseSpaces = useCallback(async () => {
    const sequence = ++courseSpaceLoadSequence.current;
    setCourseSpacesState("loading");
    setCourseSpacesMessage("");
    try {
      const result: unknown = await request("/learning/courses/me");
      if (sequence !== courseSpaceLoadSequence.current) return;
      if (!isLearningCourseSpaceList(result)) throw new Error("The learning API returned an invalid course-space list.");
      setCourseSpaces(result.items);
      setSelectedCourseOfferingId(current => result.items.some(item => item.courseOfferingId === current) ? current : "");
      setCourseSpacesState("ready");
    } catch (error) {
      if (sequence !== courseSpaceLoadSequence.current) return;
      setCourseSpaces([]);
      setSelectedCourseOfferingId("");
      setCourseSpacesState("unavailable");
      setCourseSpacesMessage(error instanceof Error && error.message === "AUTH"
        ? "Student course spaces are not enabled for this account; instructor workflows remain available."
        : "Course spaces could not be verified; no unverified empty result is assumed.");
    }
  }, [request]);

  useEffect(() => {
    const invalidatePendingWork = () => {
      assignmentLoadSequence.current += 1;
      courseSpaceLoadSequence.current += 1;
      instructorAssignmentLoadSequence.current += 1;
      instructorOfferingContextSequence.current += 1;
      submissionLoadSequence.current += 1;
      submissionMutationSequence.current += 1;
      offeringLoadSequence.current += 1;
    };
    const clearTenantScopedLearningState = () => {
      invalidatePendingWork();
      setItems([]);
      setCourseSpaces([]);
      setCourseSpacesState("loading");
      setCourseSpacesMessage("");
      setSelectedCourseOfferingId("");
      setStudentAssignmentSearch("");
      setInstructorAssignments([]);
      setSubmissions([]);
      setSelected("");
      setResponse("");
      setFeedback("");
      setCourseOfferingId("");
      setCourseOfferings([]);
      setOfferingState("loading");
      setTitle("");
      setInstructions("");
      setDueAt("");
      setBusy(false);
    };
    const handleTenantChange = () => {
      clearTenantScopedLearningState();
      setState("loading");
      setMessage("Institution changed. Reloading course offerings, student course spaces and assignments for the active institution.");
      void load();
      void loadCourseSpaces();
      void loadCourseOfferings();
    };
    const handleSessionExpired = () => {
      clearTenantScopedLearningState();
      setState("unavailable");
      setCourseSpacesState("unavailable");
      setCourseSpacesMessage("Your session has expired. Sign in again to access course spaces.");
      setOfferingState("unauthorized");
      setMessage("Your session has expired. Sign in again to access course offerings, assignments and submissions.");
    };
    window.addEventListener("ulms:tenant-context-changed", handleTenantChange);
    window.addEventListener("ulms:session-expired", handleSessionExpired);
    void load();
    void loadCourseSpaces();
    void loadCourseOfferings();
    return () => {
      invalidatePendingWork();
      window.removeEventListener("ulms:tenant-context-changed", handleTenantChange);
      window.removeEventListener("ulms:session-expired", handleSessionExpired);
    };
  }, [load, loadCourseSpaces, loadCourseOfferings]);

  async function loadInstructorAssignments() {
    const requestedOfferingId = courseOfferingId.trim();
    if (!requestedOfferingId) return;
    if (offeringState === "loading" || (offeringState === "ready" && !courseOfferings.some(offering => offering._id === requestedOfferingId))) {
      setMessage("Select an active course offering from the verified tenant list before loading instructor assignments.");
      return;
    }
    const sequence = ++instructorAssignmentLoadSequence.current;
    setBusy(true);
    setMessage("");
    try {
      const result: unknown = await request("/learning/assignments?courseOfferingId=" + encodeURIComponent(requestedOfferingId));
      if (sequence !== instructorAssignmentLoadSequence.current) return;
      if (!isLearningAssignmentList(result) || result.items.some(item => item.courseOfferingId !== requestedOfferingId)) {
        throw new Error("The instructor assignment response failed offering-scope validation.");
      }
      setInstructorAssignments(result.items);
    } catch (error) {
      if (sequence !== instructorAssignmentLoadSequence.current) return;
      setInstructorAssignments([]);
      setMessage(error instanceof Error ? error.message : "Instructor assignments could not be verified.");
    } finally {
      if (sequence === instructorAssignmentLoadSequence.current) setBusy(false);
    }
  }

  function changeCourseOfferingId(value: string) {
    instructorAssignmentLoadSequence.current += 1;
    instructorOfferingContextSequence.current += 1;
    setBusy(false);
    setInstructorAssignments([]);
    setMessage("");
    setCourseOfferingId(value);
  }

  async function create(event: FormEvent) {
    event.preventDefault();
    if (!courseOfferingId.trim() || title.trim().length < 3 || !instructions.trim() || offeringState === "loading" ||
        (offeringState === "ready" && !courseOfferings.some(offering => offering._id === courseOfferingId.trim()))) return;
    const contextSequence = instructorOfferingContextSequence.current;
    const requestedOfferingId = courseOfferingId.trim();
    setBusy(true);
    setMessage("");
    try {
      const created: unknown = await request("/learning/assignments", {
        method: "POST",
        body: JSON.stringify({
          courseOfferingId: requestedOfferingId, title, instructions,
          ...(dueAt ? { dueAt: new Date(dueAt).toISOString() } : {})
        })
      });
      if (contextSequence !== instructorOfferingContextSequence.current) return;
      if (!isLearningAssignment(created) || created.status !== "draft" || created.courseOfferingId !== requestedOfferingId) throw new Error("The created draft response failed offering-scope validation.");
      setInstructorAssignments(current => [created, ...current.filter(item => item._id !== created._id)]);
      setTitle("");
      setInstructions("");
      setDueAt("");
      try {
        const published: unknown = await request("/learning/assignments/" + encodeURIComponent(created._id) + "/publish", { method: "POST" });
        if (contextSequence !== instructorOfferingContextSequence.current) return;
        if (!isLearningAssignment(published) || published.status !== "published" || published.courseOfferingId !== requestedOfferingId) throw new Error("The publish response failed validation.");
        setInstructorAssignments(current => current.map(item => item._id === published._id ? published : item));
        setMessage("Assignment created and published.");
      } catch (publishError) {
        if (contextSequence !== instructorOfferingContextSequence.current) return;
        setMessage("The assignment draft was saved, but publishing did not complete. It remains visible below; retry Publish after checking the offering and your permissions. " +
          (publishError instanceof Error ? publishError.message : "The publish request failed."));
      }
    } catch (error) {
      if (contextSequence !== instructorOfferingContextSequence.current) return;
      setMessage(error instanceof Error ? error.message : "Assignment creation failed. Check offering access and permissions.");
    } finally {
      if (contextSequence === instructorOfferingContextSequence.current) setBusy(false);
    }
  }

  async function publishAssignment(assignment: LearningAssignment) {
    if (busy || assignment.status !== "draft" || assignment.courseOfferingId !== courseOfferingId.trim()) return;
    const contextSequence = instructorOfferingContextSequence.current;
    setBusy(true);
    setMessage("");
    try {
      const result: unknown = await request("/learning/assignments/" + encodeURIComponent(assignment._id) + "/publish", { method: "POST" });
      if (contextSequence !== instructorOfferingContextSequence.current) return;
      if (!isLearningAssignment(result) || result.status !== "published" || result.courseOfferingId !== assignment.courseOfferingId) throw new Error("The publish response failed validation.");
      setInstructorAssignments(current => current.map(item => item._id === result._id ? result : item));
      setMessage("Draft assignment published.");
    } catch (error) {
      if (contextSequence !== instructorOfferingContextSequence.current) return;
      setMessage(error instanceof Error ? error.message : "The draft could not be published. Refresh and retry.");
    } finally {
      if (contextSequence === instructorOfferingContextSequence.current) setBusy(false);
    }
  }

  async function closeAssignment(assignment: LearningAssignment) {
    if (busy || assignment.status !== "published" || assignment.courseOfferingId !== courseOfferingId.trim()) return;
    const contextSequence = instructorOfferingContextSequence.current;
    setBusy(true);
    setMessage("");
    try {
      const result: unknown = await request("/learning/assignments/" + encodeURIComponent(assignment._id) + "/close", { method: "POST" });
      if (contextSequence !== instructorOfferingContextSequence.current) return;
      if (!isLearningAssignment(result) || result.status !== "closed" || result.courseOfferingId !== assignment.courseOfferingId) throw new Error("The assignment close response failed validation.");
      const refreshed: unknown = await request("/learning/assignments?courseOfferingId=" + encodeURIComponent(assignment.courseOfferingId));
      if (contextSequence !== instructorOfferingContextSequence.current) return;
      if (!isLearningAssignmentList(refreshed) || refreshed.items.some(item => item.courseOfferingId !== assignment.courseOfferingId)) throw new Error("The assignment was closed, but the refreshed offering list could not be verified.");
      setInstructorAssignments(refreshed.items);
      setMessage("Assignment closed. New submissions are no longer accepted.");
    } catch (error) {
      if (contextSequence !== instructorOfferingContextSequence.current) return;
      setMessage(error instanceof Error ? error.message : "The assignment could not be closed. Refresh and retry.");
    } finally {
      if (contextSequence === instructorOfferingContextSequence.current) setBusy(false);
    }
  }

  function selectSubmissionAssignment(assignmentId: string) {
    if (selected !== assignmentId) {
      submissionMutationSequence.current += 1;
      setBusy(false);
    }
    setSelected(assignmentId);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const assignmentId = selected;
    if (!assignmentId || !response.trim()) return;
    const mutation = ++submissionMutationSequence.current;
    const selectedAssignment = items.find(item => item._id === assignmentId);
    if (selectedAssignment && isAssignmentPastDue(selectedAssignment.dueAt)) {
      setMessage("The submission deadline has passed. The server will not accept a late submission.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const saved: unknown = await request("/learning/assignments/" + encodeURIComponent(assignmentId) + "/submissions", {
        method: "POST", body: JSON.stringify({ responseText: response })
      });
      if (mutation !== submissionMutationSequence.current) return;
      if (!isLearningSubmission(saved) || saved.assignmentId !== assignmentId) {
        throw new Error("The saved submission response failed validation. Refresh before retrying to avoid duplicate attempts.");
      }
      setItems(current => current.map(assignment => assignment._id === assignmentId
        ? { ...assignment, submission: saved }
        : assignment));
      setResponse("");
      setMessage("Your submission was saved and verified.");
    } catch (error) {
      if (mutation !== submissionMutationSequence.current) return;
      setMessage(error instanceof Error ? error.message : "Submission failed. Check your enrolment and the assignment deadline.");
    } finally {
      if (mutation === submissionMutationSequence.current) setBusy(false);
    }
  }

  async function openSubmissions(id: string): Promise<boolean> {
    const requestedAssignmentId = id.trim();
    if (!requestedAssignmentId) return false;
    const sequence = ++submissionLoadSequence.current;
    selectSubmissionAssignment(requestedAssignmentId);
    setSubmissions([]);
    setBusy(true);
    setMessage("");
    try {
      const result: unknown = await request("/learning/assignments/" + encodeURIComponent(requestedAssignmentId) + "/submissions");
      if (sequence !== submissionLoadSequence.current) return false;
      if (!isLearningSubmissionList(result) || result.items.some(item => item.assignmentId !== requestedAssignmentId)) {
        throw new Error("The submission review response failed assignment-scope validation.");
      }
      setSubmissions(result.items);
      return true;
    } catch (error) {
      if (sequence !== submissionLoadSequence.current) return false;
      setSubmissions([]);
      setMessage(error instanceof Error ? error.message : "Submissions could not be loaded; instructor permission is required.");
      return false;
    } finally {
      if (sequence === submissionLoadSequence.current) setBusy(false);
    }
  }

  async function review(submission: LearningSubmission, decision: "reviewed" | "returned") {
    const requestedAssignmentId = selected.trim();
    if (feedback.trim().length < 1 || !requestedAssignmentId || submission.assignmentId !== requestedAssignmentId) return;
    const contextSequence = instructorOfferingContextSequence.current;
    const reviewSequence = submissionLoadSequence.current;
    setBusy(true);
    setMessage("");
    try {
      const reviewed: unknown = await request("/learning/submissions/" + encodeURIComponent(submission._id) + "/review", {
        method: "POST",
        body: JSON.stringify({ feedback, decision, expectedUpdatedAt: submission.updatedAt })
      });
      if (contextSequence !== instructorOfferingContextSequence.current || reviewSequence !== submissionLoadSequence.current) return;
      if (!isLearningSubmission(reviewed) ||
          reviewed._id !== submission._id ||
          reviewed.assignmentId !== requestedAssignmentId ||
          reviewed.status !== decision) {
        throw new Error("The review response failed validation. Refresh submissions before assuming feedback was recorded.");
      }
      setFeedback("");
      const refreshed = await openSubmissions(requestedAssignmentId);
      if (contextSequence === instructorOfferingContextSequence.current && refreshed) {
        setMessage(decision === "reviewed" ? "Submission reviewed and verified." : "Submission returned for revision and verified.");
      }
    } catch (error) {
      if (contextSequence !== instructorOfferingContextSequence.current || reviewSequence !== submissionLoadSequence.current) return;
      setMessage(error instanceof Error ? error.message : "The submission changed or could not be reviewed. Refresh and retry.");
    } finally {
      if (contextSequence === instructorOfferingContextSequence.current && reviewSequence === submissionLoadSequence.current) setBusy(false);
    }
  }

  const visibleStudentAssignments = selectedCourseOfferingId
    ? items.filter(item => item.courseOfferingId === selectedCourseOfferingId)
    : items;
  const selectedCourseSpace = courseSpaces.find(space => space.courseOfferingId === selectedCourseOfferingId);
  const filteredStudentAssignments = visibleStudentAssignments.filter(assignment => {
    const query = studentAssignmentSearch.trim().toLocaleLowerCase();
    return !query || [assignment.title, assignment.instructions, assignment.status].join(" ").toLocaleLowerCase().includes(query);
  });

  return <section className="workspace-stack">
    <section className="panel">
      <div className="panel-head">
        <div><p className="eyebrow">TEACHING & LEARNING</p><h2>Learning assignments</h2>
          <p>Published assignments, student text submissions, resubmissions and instructor feedback.</p></div>
        <button className="btn secondary" type="button" disabled={busy} onClick={() => { void load(); void loadCourseSpaces(); void loadCourseOfferings(); }}>Refresh</button>
      </div>
      {message && <div className="alert" role="status">{message}</div>}
      <section className="form-panel">
        <div className="panel-head">
          <div><h3>Your course spaces</h3><p>Courses linked to your active student enrolments. Select a course to filter its assignments.</p></div>
          <button className="btn secondary" type="button" onClick={() => void loadCourseSpaces()}>Refresh courses</button>
        </div>
        {courseSpacesMessage && <div className="alert" role="status">{courseSpacesMessage}</div>}
        {courseSpacesState === "loading" ? <p>Loading your course spaces…</p> :
          courseSpacesState === "unavailable" ? <p>Course-space access is unavailable for this account. No empty course list is assumed.</p> :
            courseSpaces.length === 0 ? <p>No course spaces are linked to your active student enrolments.</p> :
              <div className="form-grid">{courseSpaces.map(space => <article className="panel" key={space.courseOfferingId}>
                <p className="eyebrow">{space.courseCode} · {space.offeringCode}</p>
                <h4>{space.courseTitle}</h4>
                <p>{space.offeringTitle}</p>
                {space.courseDescription && <p>{space.courseDescription}</p>}
                <p>Credits: {space.courseCredits} · Term: {space.academicTermId}</p>
                <p>Offering status: {space.offeringStatus}</p>
                <button type="button" className={selectedCourseOfferingId === space.courseOfferingId ? "btn primary" : "btn secondary"}
                  aria-pressed={selectedCourseOfferingId === space.courseOfferingId}
                  onClick={() => setSelectedCourseOfferingId(space.courseOfferingId)}>View assignments</button>
              </article>)}</div>}
        {selectedCourseSpace && <div className="form-actions">
          <p>Assignments filtered to <strong>{selectedCourseSpace.courseCode} · {selectedCourseSpace.offeringTitle}</strong>.</p>
          <button type="button" className="btn secondary" onClick={() => setSelectedCourseOfferingId("")}>Show all assignments</button>
        </div>}
      </section>
      <section className="form-panel">
        <div className="panel-head"><div><h3>Student assignments</h3><p role="status" aria-live="polite">{state === "ready" ? `Showing ${filteredStudentAssignments.length} of ${visibleStudentAssignments.length} assignment(s)` : "Assignment register is not yet verified."}</p></div><label>Search assignments<input aria-label="Search student assignments" type="search" value={studentAssignmentSearch} onChange={event => setStudentAssignmentSearch(event.target.value)} placeholder="Title, instructions or status" /></label>{studentAssignmentSearch && <button type="button" className="btn secondary" onClick={() => setStudentAssignmentSearch("")}>Clear search</button>}</div>
        {state === "loading" ? <p>Loading your assignments…</p> :
          state === "unavailable" ? <p>Student assignment data could not be verified. Sign in with an active student membership and retry.</p> :
            <div className="table-scroll"><table className="data-table"><caption className="sr-only">Student assignment register showing assignment details, due date, publication status and the learner submission and feedback state</caption><thead><tr><th scope="col">Assignment</th><th scope="col">Due</th><th scope="col">Status</th><th scope="col">Your work</th></tr></thead>
              <tbody>{filteredStudentAssignments.map(assignment => <tr key={assignment._id}>
                <td><strong>{assignment.title}</strong><p>{assignment.instructions}</p></td>
                <td>{assignment.dueAt ? <>{new Date(assignment.dueAt).toLocaleString()}{isAssignmentPastDue(assignment.dueAt) && <p className="form-hint" role="status">Deadline passed</p>}</> : "No deadline"}</td>
                <td>{assignment.status}</td>
                <td>{assignment.submission ? <>Attempt {assignment.submission.attempt} · {assignment.submission.status}
                  {assignment.submission.feedback && <p>Feedback: {assignment.submission.feedback}</p>}</> : "Not submitted"}
                  {assignment.status === "published" && assignment.submission?.status !== "reviewed" &&
                    (isAssignmentPastDue(assignment.dueAt) ? <p className="form-hint" role="status">Deadline passed. Submissions are closed for this assignment.</p> :
                    <form onSubmit={submit}><label>Text response<textarea required maxLength={50000}
                      value={selected === assignment._id ? response : ""}
                      onFocus={() => selectSubmissionAssignment(assignment._id)}
                      onChange={event => { selectSubmissionAssignment(assignment._id); setResponse(event.target.value); }}/></label>
                      <button className="btn primary" disabled={busy || selected !== assignment._id || !response.trim()}>
                        {assignment.submission ? "Resubmit" : "Submit"}
                      </button></form>)}
                </td>
              </tr>)}{filteredStudentAssignments.length === 0 && <tr><td colSpan={4}>{studentAssignmentSearch ? "No assignments match this search." : selectedCourseOfferingId ? "No published assignments are currently available for this course space." : "No published assignments are currently available for your active course enrolments."}</td></tr>}</tbody>
            </table></div>}
      </section>
      <section className="form-panel">
        <h3>Instructor · create assignment</h3>
        <form onSubmit={create}>
          <div className="form-grid">
            <label>Active course offering{offeringState === "ready" ? <select required value={courseOfferingId} onChange={event => changeCourseOfferingId(event.target.value)}>
              <option value="">Select an active course offering</option>
              {courseOfferings.map(offering => <option key={offering._id} value={offering._id}>{learningOfferingLabel(offering)}</option>)}
            </select> : offeringState === "loading" ? <select aria-label="Active course offering" value="" disabled><option value="">Loading tenant course offerings…</option></select> : <input required value={courseOfferingId} onChange={event => changeCourseOfferingId(event.target.value)} placeholder="Enter offering ID only when the list is unavailable" />}
              {offeringState === "loading" && <small className="form-hint">Wait for the tenant-scoped offering list before creating or loading instructor assignments.</small>}
              {offeringState === "ready" && courseOfferings.length === 0 && <small className="form-hint">No active course offerings are available in this institution.</small>}
              {offeringState === "unauthorized" && <small className="form-hint">Course offering list access is not granted to this account. Server-side learning permissions still validate any entered ID.</small>}
              {offeringState === "unavailable" && <small className="form-hint">The offering list could not be verified. The server will validate any entered ID.</small>}
            </label>
            <label>Assignment title<input required minLength={3} maxLength={160} value={title} onChange={event => setTitle(event.target.value)}/></label>
            <label>Due date<input type="datetime-local" value={dueAt} onChange={event => setDueAt(event.target.value)}/></label>
          </div>
          <label>Instructions<textarea required maxLength={10000} value={instructions} onChange={event => setInstructions(event.target.value)}/></label>
          <div className="form-actions"><button className="btn primary" disabled={busy || offeringState === "loading" || (offeringState === "ready" && !courseOfferings.some(offering => offering._id === courseOfferingId.trim()))}>Create and publish</button>
            <button type="button" className="btn secondary" disabled={busy || !courseOfferingId.trim()} onClick={() => void loadInstructorAssignments()}>Load offering assignments</button></div>
        </form>
        {instructorAssignments.length > 0 && <div className="table-scroll"><table className="data-table">
          <caption className="sr-only">Instructor assignment register showing assignment title, publication status, identifier and available review or publication actions</caption><thead><tr><th scope="col">Assignment</th><th scope="col">Status</th><th scope="col">Identifier</th><th scope="col">Review</th></tr></thead>
          <tbody>{instructorAssignments.map(assignment => <tr key={assignment._id}><td>{assignment.title}</td><td>{assignment.status}</td>
            <td><code>{assignment._id}</code></td><td><div className="form-actions"><button type="button" className="btn secondary" disabled={busy}
              aria-label={"Review submissions for " + assignment.title + " (" + assignment._id + ")"} onClick={() => void openSubmissions(assignment._id)}>Review submissions</button>{assignment.status === "draft" && <button type="button" className="btn primary" disabled={busy}
              aria-label={"Publish draft assignment " + assignment.title + " (" + assignment._id + ")"} onClick={() => void publishAssignment(assignment)}>Publish draft</button>}{assignment.status === "published" && <button type="button" className="btn secondary" disabled={busy}
              aria-label={"Close assignment " + assignment.title + " (" + assignment._id + ")"} onClick={() => void closeAssignment(assignment)}>Close assignment</button>}</div></td></tr>)}</tbody>
        </table></div>}
      </section>
      <section className="form-panel">
        <h3>Instructor · submission review</h3>
        <div className="form-grid"><label>Assignment identifier<input value={selected} onChange={event => { submissionLoadSequence.current += 1; setSubmissions([]); setMessage(""); setBusy(false); setSelected(event.target.value); }} placeholder="Assignment ID"/></label>
          <button className="btn secondary" type="button" disabled={busy || !selected} onClick={() => void openSubmissions(selected)}>Load submissions</button></div>
        {submissions.map(submission => <article className="panel" key={submission._id}>
          <p><strong>Submission</strong> · attempt {submission.attempt} · {submission.status}</p><p>{submission.responseText}</p>
          <label>Feedback<textarea value={feedback} onChange={event => setFeedback(event.target.value)} maxLength={5000}/></label>
          <div className="form-actions"><button type="button" className="btn secondary" disabled={busy || !feedback.trim()} aria-label={"Return submission " + submission._id + " attempt " + submission.attempt + " for revision"} onClick={() => void review(submission, "returned")}>Return for revision</button>
            <button type="button" className="btn primary" disabled={busy || !feedback.trim()} aria-label={"Mark submission " + submission._id + " attempt " + submission.attempt + " reviewed"} onClick={() => void review(submission, "reviewed")}>Mark reviewed</button></div>
        </article>)}
      </section>
    </section>
  </section>;
}
