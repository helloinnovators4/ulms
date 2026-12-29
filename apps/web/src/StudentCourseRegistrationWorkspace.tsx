import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { isMyEnrollmentList, isStudentEnrollment, isStudentOfferingList, type StudentEnrollment } from "./student-enrollment-contract.mjs";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;

export default function StudentCourseRegistrationWorkspace({ request }: { request: ApiRequest }) {
  const sequence = useRef(0);
  const mutationSequence = useRef(0);
  const [offerings, setOfferings] = useState<Array<{_id:string;code?:string;title?:string;academicTermId?:string;status:string}>>([]);
  const [enrollments, setEnrollments] = useState<StudentEnrollment[]>([]);
  const [loading, setLoading] = useState(false);
  const [availability, setAvailability] = useState({ offerings: "idle" as "idle" | "loading" | "ready" | "unauthorized" | "unavailable", enrollments: "idle" as "idle" | "loading" | "ready" | "unauthorized" | "unavailable" });
  const [savingOffering, setSavingOffering] = useState("");
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [withdrawTarget, setWithdrawTarget] = useState<StudentEnrollment | null>(null);
  const [withdrawReason, setWithdrawReason] = useState("");

  const load = useCallback(async (): Promise<boolean> => {
    const current = ++sequence.current;
    setLoading(true); setMessage("");
    setAvailability({ offerings: "loading", enrollments: "loading" });
    const [offeringResult, enrollmentResult] = await Promise.allSettled([
      request<unknown>("/academic/enrollments/me/available-offerings"),
      request<unknown>("/academic/enrollments/me")
    ]);
    if (current !== sequence.current) return false;
    let validOfferings = false;
    if (offeringResult.status === "fulfilled" && isStudentOfferingList(offeringResult.value)) {
      validOfferings = true;
      setOfferings(offeringResult.value.items);
      setAvailability(current => ({ ...current, offerings: "ready" }));
    } else {
      setOfferings([]);
      setAvailability(current => ({ ...current, offerings: offeringResult.status === "rejected" && offeringResult.reason instanceof Error && offeringResult.reason.message === "AUTH" ? "unauthorized" : "unavailable" }));
    }
    let validEnrollments = false;
    if (enrollmentResult.status === "fulfilled" && isMyEnrollmentList(enrollmentResult.value)) {
      validEnrollments = true;
      setEnrollments(enrollmentResult.value.items);
      setAvailability(current => ({ ...current, enrollments: "ready" }));
    } else {
      setEnrollments([]);
      setAvailability(current => ({ ...current, enrollments: enrollmentResult.status === "rejected" && enrollmentResult.reason instanceof Error && enrollmentResult.reason.message === "AUTH" ? "unauthorized" : "unavailable" }));
    }
    if (!validOfferings || !validEnrollments) {
      const offeringsDenied = !validOfferings && offeringResult.status === "rejected" && offeringResult.reason instanceof Error && offeringResult.reason.message === "AUTH";
      const enrollmentsDenied = !validEnrollments && enrollmentResult.status === "rejected" && enrollmentResult.reason instanceof Error && enrollmentResult.reason.message === "AUTH";
      const denied = [offeringsDenied ? "eligible course offerings access denied" : "", enrollmentsDenied ? "enrolment history access denied" : ""].filter(Boolean).join(" and ");
      const unavailable = [!validOfferings && !offeringsDenied ? "eligible course offerings unavailable" : "", !validEnrollments && !enrollmentsDenied ? "your enrolment history unavailable" : ""].filter(Boolean).join(" and ");
      setMessage([denied, unavailable].filter(Boolean).join("; ") + ". Available verified data remains visible, but registration and withdrawal are disabled until both API responses are valid. Confirm active student membership, programme assignment, curriculum, identity linking and the required self-service permissions.");
    }
    setLoading(false);
    return validOfferings && validEnrollments;
  }, [request]);

  useEffect(() => {
    const clearWorkspace = () => {
      sequence.current += 1;
      mutationSequence.current += 1;
      setOfferings([]);
      setEnrollments([]);
      setSavingOffering("");
      setWithdrawTarget(null);
      setWithdrawReason("");
    };
    const handleTenantChange = () => {
      clearWorkspace();
      setLoading(true);
      setMessage("Institution changed. Reloading course offerings and enrolment history for the active institution.");
      void load();
    };
    const handleSessionExpired = () => {
      clearWorkspace();
      setLoading(false);
      setAvailability({ offerings: "unauthorized", enrollments: "unauthorized" });
      setMessage("Your session has expired. Sign in again to view or change course registrations.");
    };
    window.addEventListener("ulms:tenant-context-changed", handleTenantChange);
    window.addEventListener("ulms:session-expired", handleSessionExpired);
    void load();
    return () => {
      sequence.current += 1;
      mutationSequence.current += 1;
      window.removeEventListener("ulms:tenant-context-changed", handleTenantChange);
      window.removeEventListener("ulms:session-expired", handleSessionExpired);
    };
  }, [load]);

  const activeEnrollmentIds = useMemo(() => new Set(enrollments.filter(item => item.status === "active").map(item => item.parentResourceId)), [enrollments]);
  const visibleOfferings = useMemo(() => offerings.filter(item => {
    const text = [item.code, item.title, item.academicTermId, item._id].filter(Boolean).join(" ").toLowerCase();
    return text.includes(query.trim().toLowerCase());
  }), [offerings, query]);
  const visibleHistory = enrollments.filter(item => showHistory || item.status === "active");
  const registrationReady = availability.offerings === "ready" && availability.enrollments === "ready";

  async function register(offeringId: string) {
    const mutation = ++mutationSequence.current;
    setSavingOffering(offeringId); setMessage("");
    try {
      const result: unknown = await request<unknown>("/academic/enrollments/me", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ courseOfferingId: offeringId })
      });
      if (!isStudentEnrollment(result) || result.status !== "active" || result.parentResourceId !== offeringId) {
        throw new Error("The registration response failed validation. Refresh your enrolment history before attempting another registration.");
      }
      if (mutation !== mutationSequence.current) return;
      const refreshed = await load();
      if (mutation !== mutationSequence.current) return;
      setMessage(refreshed
        ? "You are now enrolled in the selected active course offering."
        : "Your registration request was accepted, but the refreshed course/enrolment data could not be verified. Refresh before attempting another registration.");
    } catch (error) {
      if (mutation !== mutationSequence.current) return;
      setMessage(error instanceof Error ? error.message : "The registration could not be completed.");
    } finally { if (mutation === mutationSequence.current) setSavingOffering(""); }
  }

  async function submitWithdrawal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!withdrawTarget || availability.enrollments !== "ready" || loading || savingOffering || withdrawReason.trim().length < 5) return;
    const currentTarget = enrollments.find(item => item.resourceId === withdrawTarget.resourceId);
    if (!currentTarget || currentTarget.status !== "active" || currentTarget.updatedAt !== withdrawTarget.updatedAt) {
      setWithdrawTarget(null);
      setMessage("This enrolment is no longer the verified active version. Refresh your history before attempting a withdrawal.");
      return;
    }
    const mutation = ++mutationSequence.current;
    setSavingOffering(withdrawTarget.parentResourceId); setMessage("");
    try {
      const result: unknown = await request<unknown>("/academic/enrollments/me/" + encodeURIComponent(withdrawTarget.resourceId) + "/withdraw", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ expectedUpdatedAt: withdrawTarget.updatedAt, reason: withdrawReason.trim() })
      });
      if (!isStudentEnrollment(result) || result.status !== "archived" || result.resourceId !== withdrawTarget.resourceId) {
        throw new Error("The withdrawal response failed validation. Refresh your enrolment history before attempting another change.");
      }
      if (mutation !== mutationSequence.current) return;
      setWithdrawTarget(null); setWithdrawReason("");
      const refreshed = await load();
      if (mutation !== mutationSequence.current) return;
      setMessage(refreshed
        ? "Your enrolment was withdrawn. The archived record remains in your history."
        : "Your withdrawal request was accepted, but the refreshed course/enrolment data could not be verified. Refresh before attempting another change.");
    } catch (error) {
      if (mutation !== mutationSequence.current) return;
      setMessage(error instanceof Error ? error.message : "The enrolment could not be withdrawn.");
    } finally { if (mutation === mutationSequence.current) setSavingOffering(""); }
  }

  return <section className="panel student-course-registration">
    <div className="panel-head"><div><p className="eyebrow">STUDENT SELF-SERVICE</p><h2>Course registration</h2>
      <p>Discover active course offerings and register using your verified student account. Your student record identifier is resolved by the server.</p></div>
      <button type="button" className="btn secondary" disabled={loading || Boolean(savingOffering)} onClick={() => void load()}>Refresh</button></div>
    {message && <div className="alert" role="status">{message}</div>}
    <div className="gradebook-metrics">
      <article className="panel metric-card"><span>ELIGIBLE OFFERINGS</span><strong>{availability.offerings === "ready" ? offerings.length : "—"}</strong><small>{availability.offerings === "ready" ? "In your published programme curriculum" : "Not verified"}</small></article>
      <article className="panel metric-card"><span>MY ACTIVE ENROLMENTS</span><strong>{availability.enrollments === "ready" ? enrollments.filter(item => item.status === "active").length : "—"}</strong><small>{availability.enrollments === "ready" ? "Current registrations" : "Not verified"}</small></article>
      <article className="panel metric-card"><span>REGISTRATION HISTORY</span><strong>{availability.enrollments === "ready" ? enrollments.length : "—"}</strong><small>{availability.enrollments === "ready" ? "Active and withdrawn records" : "Not verified"}</small></article>
    </div>
    <div className="result-history-filters">
      <label>Find a course offering<input aria-label="Find a course offering" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Course code, title or academic term…"/></label>
      {query && <button type="button" className="btn secondary" onClick={() => setQuery("")}>Clear search</button>}
      <p role="status" aria-live="polite">{availability.offerings === "ready" ? `Showing ${visibleOfferings.length} of ${offerings.length} eligible course offering(s)` : "Eligible offering count is not yet verified."}</p>
      <label className="inline-checkbox"><input type="checkbox" checked={showHistory} onChange={event => setShowHistory(event.target.checked)}/> Show withdrawn registration history</label>
    </div>
    <div className="table-scroll"><table className="data-table">
      <caption>Active course offerings available for registration</caption>
      <thead><tr><th scope="col">Course</th><th scope="col">Academic term</th><th scope="col">Offering</th><th scope="col">Registration</th></tr></thead>
      <tbody>{visibleOfferings.map(item => <tr key={item._id}><td><strong>{item.code ?? item._id}</strong><br/>{item.title ?? "Course offering"}</td>
        <td>{item.academicTermId ?? "—"}</td><td><code>{item._id}</code></td>
        <td>{activeEnrollmentIds.has(item._id) ? <span className="pill green">Enrolled</span> :
          <button type="button" className="text-button" disabled={loading || !registrationReady || Boolean(savingOffering)} onClick={() => void register(item._id)}>{savingOffering === item._id ? "Registering…" : "Register"}</button>}</td></tr>)}
        {availability.offerings === "loading" && <tr><td colSpan={4}>Loading eligible course offerings…</td></tr>}
        {availability.offerings === "unauthorized" && <tr><td colSpan={4}>Access to eligible course offerings is denied. Verify your active student membership and self-service permissions.</td></tr>}
        {availability.offerings === "unavailable" && <tr><td colSpan={4}>Eligible course offerings are unavailable or could not be verified. No empty result is assumed.</td></tr>}
        {availability.offerings === "ready" && visibleOfferings.length === 0 && <tr><td colSpan={4}>No active course offerings match this search.</td></tr>}</tbody>
    </table></div>
    <div className="panel-head"><div><h3>My enrolment history</h3><p role="status" aria-live="polite">{availability.enrollments === "ready" ? `Showing ${visibleHistory.length} of ${enrollments.length} enrolment record(s)` : "Enrolment history count is not yet verified."}</p><p>Only records linked to your verified active student identity are returned.</p></div></div>
    <div className="table-scroll"><table className="data-table">
      <caption>My course enrolment history, including course offering, registration date, status and available actions</caption>
      <thead><tr><th scope="col">Enrolment reference</th><th scope="col">Course offering</th><th scope="col">Registered</th><th scope="col">Status</th><th scope="col">Action</th></tr></thead>
      <tbody>{visibleHistory.map(item => <tr key={item.resourceId}><td><code>{item.resourceId}</code></td><td>{offerings.find(offering => offering._id === item.parentResourceId)?.code ?? item.parentResourceId}<br/><small>{offerings.find(offering => offering._id === item.parentResourceId)?.title ?? "Course offering"}</small></td>
        <td>{new Date(item.createdAt).toLocaleString()}</td><td><span className={"pill " + (item.status === "active" ? "green" : "amber")}>{item.status.toUpperCase()}</span></td>
        <td>{item.status === "active" ? <button type="button" className="text-button" disabled={loading || availability.enrollments !== "ready" || Boolean(savingOffering)} onClick={() => {setWithdrawTarget(item);setWithdrawReason("");}}>Withdraw</button> : <span className="muted">Archived</span>}</td></tr>)}
        {availability.enrollments === "loading" && <tr><td colSpan={5}>Loading your enrolment history…</td></tr>}
        {availability.enrollments === "unauthorized" && <tr><td colSpan={5}>Access to your enrolment history is denied. Verify your signed-in student identity and self-service permissions.</td></tr>}
        {availability.enrollments === "unavailable" && <tr><td colSpan={5}>Your enrolment history is unavailable or could not be verified. No empty result is assumed.</td></tr>}
        {availability.enrollments === "ready" && visibleHistory.length === 0 && <tr><td colSpan={5}>No enrolment records are linked to your student account.</td></tr>}</tbody>
    </table></div>
    {withdrawTarget && <form className="form-panel" onSubmit={submitWithdrawal}>
      <div className="panel-head"><div><h3>Withdraw course enrolment</h3><p>This action archives the current registration and retains its audit history.</p></div>
        <button type="button" className="close" disabled={Boolean(savingOffering)} onClick={() => setWithdrawTarget(null)}>×</button></div>
      <label>Withdrawal reason (5–500 characters)<textarea required minLength={5} maxLength={500} rows={3} value={withdrawReason} onChange={event => setWithdrawReason(event.target.value)} placeholder="Explain why you are withdrawing from this course."/></label>
      <div className="form-actions"><button type="button" className="btn secondary" onClick={() => setWithdrawTarget(null)}>Cancel</button><button type="submit" className="btn primary" disabled={loading || availability.enrollments !== "ready" || Boolean(savingOffering) || withdrawReason.trim().length < 5}>Confirm withdrawal</button></div>
    </form>}
    {loading && <p className="form-hint" role="status">Loading active offerings and your enrolment history…</p>}
    <p className="inline-note">Registration eligibility is enforced by the institution API: active student membership and an unambiguous student identity link; an active student and course offering; inclusion in the effective published programme curriculum; an active, published academic calendar and eligible term; the configured registration window; available offering capacity; and duplicate active-enrolment prevention. The current workflow does not yet expose waitlist management, prerequisite-rule evaluation, fee-hold clearance or timetable-collision checks. Those checks must be implemented and enforced by the authoritative registration service before they can be treated as operational.</p>
  </section>;
}
