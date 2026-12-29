import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { isActiveCourseOfferingList, isActiveStudentList, isEnrollmentResourceList, isEnrollmentArchiveResult } from "./enrollment-contract.mjs";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
type Student = { resourceId: string; displayName: string; updatedAt: string };
type Offering = { _id: string; code: string; title: string; courseId: string; academicTermId: string; organizationId: string; updatedAt: string };
type Enrollment = { resourceId: string; displayName: string; parentResourceId: string; updatedAt: string };

export default function EnrollmentWorkspace({ request }: { request: ApiRequest }) {
  const sequence = useRef(0);
  const mutationSequence = useRef(0);
  const [students, setStudents] = useState<Student[]>([]);
  const [offerings, setOfferings] = useState<Offering[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [offeringId, setOfferingId] = useState("");
  const offeringIdRef = useRef(offeringId);
  offeringIdRef.current = offeringId;
  const [studentId, setStudentId] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [availability, setAvailability] = useState({ students: "idle" as "idle" | "loading" | "ready" | "unavailable", offerings: "idle" as "idle" | "loading" | "ready" | "unavailable", enrollments: "idle" as "idle" | "loading" | "ready" | "unavailable" });
  const [withdrawal, setWithdrawal] = useState<Enrollment | null>(null);
  const [withdrawalReason, setWithdrawalReason] = useState("");
  const [loadedOfferingId, setLoadedOfferingId] = useState("");

  const loadBase = useCallback(async (): Promise<boolean> => {
    const current = ++sequence.current;
    setLoading(true); setMessage("");
    const selectedOfferingId = offeringIdRef.current;
    if (selectedOfferingId) { setLoadedOfferingId(selectedOfferingId); setEnrollments([]); }
    setAvailability(state => ({ ...state, students: "loading", offerings: "loading", enrollments: selectedOfferingId ? "loading" : "idle" }));
    const [studentResult, offeringResult] = await Promise.allSettled([
      request<unknown>("/academic/resources?resourceType=student&status=active&limit=100"),
      request<unknown>("/academic/course-offerings?status=active&limit=100")
    ]);
    if (current !== sequence.current) return false;

    const studentItems = studentResult.status === "fulfilled" && isActiveStudentList(studentResult.value)
      ? studentResult.value.items : null;
    const offeringItems = offeringResult.status === "fulfilled" && isActiveCourseOfferingList(offeringResult.value)
      ? offeringResult.value.items : null;
    const studentsValid = studentItems !== null;
    const offeringsValid = offeringItems !== null;
    if (studentItems) {
      setStudents(studentItems);
      setStudentId(currentId => currentId && studentItems.some(item => item.resourceId === currentId) ? currentId : "");
    } else {
      setStudents([]);
      setStudentId("");
    }
    if (offeringItems) {
      setOfferings(offeringItems);
      const nextOfferingId = offeringItems.some(item => item._id === selectedOfferingId) ? selectedOfferingId : offeringItems[0]?._id ?? "";
      offeringIdRef.current = nextOfferingId;
      setOfferingId(nextOfferingId);
    } else {
      setOfferings([]);
      setOfferingId("");
    }
    setAvailability(state => ({
      ...state,
      students: studentsValid ? "ready" : "unavailable",
      offerings: offeringsValid ? "ready" : "unavailable",
      enrollments: selectedOfferingId ? (!studentsValid || !offeringsValid ? "unavailable" : "loading") : "idle"
    }));
    setLoading(false);
    return studentsValid && offeringsValid;
  }, [request]);

  const loadEnrollments = useCallback(async (id: string): Promise<boolean> => {
    // Invalidate every earlier register read, including when the selection is cleared.
    const current = ++sequence.current;
    if (!id) {
      setLoadedOfferingId("");
      setEnrollments([]);
      setAvailability(state => ({ ...state, enrollments: "idle" }));
      setLoading(false);
      return true;
    }
    setLoadedOfferingId(id);
    setLoading(true);
    setAvailability(state => ({ ...state, enrollments: "loading" }));
    try {
      const result: unknown = await request<unknown>(
        "/academic/resources?resourceType=enrollment&status=active&parentResourceType=course_offering&parentResourceId=" +
        encodeURIComponent(id) + "&limit=100"
      );
      if (current !== sequence.current) return false;
      if (!isEnrollmentResourceList(result, id)) throw new Error("INVALID_RESPONSE");
      setEnrollments(result.items);
      setAvailability(state => ({ ...state, enrollments: "ready" }));
      return true;
    } catch {
      if (current !== sequence.current) return false;
      setEnrollments([]);
      setAvailability(state => ({ ...state, enrollments: "unavailable" }));
      return false;
    } finally { if (current === sequence.current) setLoading(false); }
  }, [request]);

  useEffect(() => {
    const invalidatePendingWork = () => {
      sequence.current += 1;
      mutationSequence.current += 1;
      setLoading(false);
      setSaving(false);
      setWithdrawal(null);
      setWithdrawalReason("");
      setMessage("");
    };
    const clearTenantData = () => {
      invalidatePendingWork();
      offeringIdRef.current = "";
      setOfferingId("");
      setStudentId("");
      setStudents([]);
      setOfferings([]);
      setEnrollments([]);
      setLoadedOfferingId("");
      setSearch("");
      setAvailability({ students: "idle", offerings: "idle", enrollments: "idle" });
    };
    const handleTenantChange = () => {
      clearTenantData();
      void loadBase();
    };
    const handleSessionExpired = () => {
      clearTenantData();
      setAvailability({ students: "unavailable", offerings: "unavailable", enrollments: "unavailable" });
      setMessage("Your session has expired. Sign in again to access enrolment records.");
    };
    window.addEventListener("ulms:tenant-context-changed", handleTenantChange);
    window.addEventListener("ulms:session-expired", handleSessionExpired);
    void loadBase();
    return () => {
      invalidatePendingWork();
      window.removeEventListener("ulms:tenant-context-changed", handleTenantChange);
      window.removeEventListener("ulms:session-expired", handleSessionExpired);
    };
  }, [loadBase]);
  useEffect(() => { void loadEnrollments(offeringId); }, [offeringId, loadEnrollments]);

  const selectedOffering = offerings.find(item => item._id === offeringId);
  const selectedStudent = students.find(item => item.resourceId === studentId);
  const selectedRegisterReady = availability.enrollments === "ready" && loadedOfferingId === offeringId;
  const selectedRegisterUnavailable = availability.enrollments === "unavailable" && loadedOfferingId === offeringId;
  const registrationReady = availability.students === "ready" && availability.offerings === "ready" && selectedRegisterReady;
  const visible = useMemo(() => {
    const q = search.trim().toLocaleLowerCase();
    return enrollments.filter(item => !q || [item.displayName, item.resourceId].join(" ").toLocaleLowerCase().includes(q));
  }, [enrollments, search]);

  async function submitEnrollment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedOffering || !selectedStudent) return;
    const mutation = ++mutationSequence.current;
    const targetOfferingId = selectedOffering._id;
    setSaving(true); setMessage("");
    try {
      const enrollmentResourceId = crypto.randomUUID();
      const created: unknown = await request("/academic/resources", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({
          resourceType: "enrollment",
          resourceId: enrollmentResourceId,
          displayName: selectedStudent.displayName,
          parentResourceType: "course_offering",
          parentResourceId: targetOfferingId,
          studentResourceId: selectedStudent.resourceId
        })
      });
      if (!isEnrollmentResourceList({ items: [created], limit: 1 }, targetOfferingId) || (created as Enrollment).resourceId !== enrollmentResourceId || (created as Enrollment).displayName !== selectedStudent.displayName) {
        throw new Error("The enrolment response failed validation. Refresh the register before assuming the student was enrolled.");
      }
      if (mutation !== mutationSequence.current) return;
      setStudentId("");
      const refreshed = await loadEnrollments(targetOfferingId);
      if (mutation !== mutationSequence.current) return;
      setMessage(refreshed
        ? "Student enrolled. The server confirmed the student, active offering and duplicate-enrollment checks."
        : "The enrolment request was accepted, but the active enrolment register could not be refreshed. Reload before relying on the displayed count.");
    } catch (error) {
      if (mutation !== mutationSequence.current) return;
      setMessage(error instanceof Error ? error.message : "The student could not be enrolled.");
    } finally { if (mutation === mutationSequence.current) setSaving(false); }
  }

  async function withdrawEnrollment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!withdrawal || withdrawalReason.trim().length < 5) return;
    const mutation = ++mutationSequence.current;
    const targetOfferingId = selectedOffering?._id ?? "";
    const targetEnrollmentId = withdrawal.resourceId;
    setSaving(true); setMessage("");
    try {
      const archived: unknown = await request("/academic/resources/enrollment/" + encodeURIComponent(targetEnrollmentId) + "/archive", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ reason: withdrawalReason.trim(), expectedUpdatedAt: withdrawal.updatedAt })
      });
      if (!isEnrollmentArchiveResult(archived, targetEnrollmentId)) {
        throw new Error("The withdrawal response failed validation. Refresh the register before assuming the enrolment was withdrawn.");
      }
      if (mutation !== mutationSequence.current) return;
      setWithdrawal(null); setWithdrawalReason("");
      const refreshed = targetOfferingId ? await loadEnrollments(targetOfferingId) : true;
      if (mutation !== mutationSequence.current) return;
      setMessage(refreshed
        ? "Enrolment withdrawn. The reason and actor were written to the transactional event log."
        : "The withdrawal request was accepted, but the active enrolment register could not be refreshed. Reload before relying on the displayed count.");
    } catch (error) {
      if (mutation !== mutationSequence.current) return;
      setMessage(error instanceof Error ? error.message : "The enrolment could not be withdrawn.");
    } finally { if (mutation === mutationSequence.current) setSaving(false); }
  }

  return <div className="workspace-stack">
    <section className="panel">
      <div className="panel-head"><div><p className="eyebrow">ACADEMIC OPERATIONS</p><h2>Student enrolment</h2>
        <p>Register students into active course offerings and process reasoned withdrawals.</p></div>
        <button type="button" className="btn secondary" disabled={loading} onClick={() => void (async () => { const valid = await loadBase(); if (valid) await loadEnrollments(offeringIdRef.current); })()}>Refresh</button></div>
      <div className="form-grid">
        <label>Active course offering<select value={offeringId} onChange={event => { mutationSequence.current += 1; setSaving(false); setWithdrawal(null); setWithdrawalReason(""); offeringIdRef.current = event.target.value; setOfferingId(event.target.value); }}>
          <option value="">Select an active course offering</option>
          {offerings.map(item => <option key={item._id} value={item._id}>{item.code} · {item.title} · {item.academicTermId}</option>)}
        </select></label>
        <label>Search active enrolments<input aria-label="Search active enrolments" type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Student name or enrolment reference"/></label>
        {search && <button type="button" className="btn secondary" onClick={() => setSearch("")}>Clear search</button>}
      </div>
    </section>
    {message && <div className="alert" role="status">{message}</div>}
    {(availability.students === "unavailable" || availability.offerings === "unavailable" || availability.enrollments === "unavailable") && <div className="alert" role="status">{[availability.students === "unavailable" ? "Active student records are unavailable or could not be verified." : "", availability.offerings === "unavailable" ? "Active course offerings are unavailable or could not be verified." : "", selectedRegisterUnavailable ? "The selected offering enrolment register is unavailable or could not be verified." : ""].filter(Boolean).join(" ")} No unavailable response is treated as an empty result.</div>}
    {!selectedOffering && <section className="panel"><div className="empty"><h3>{availability.offerings === "loading" ? "Loading active course offerings" : availability.offerings === "unavailable" ? "Active course offerings unavailable" : offerings.length === 0 && availability.offerings === "ready" ? "No active course offerings available" : "No active course offering selected"}</h3><p>{availability.offerings === "unavailable" ? "The course-offering service did not return a verified response. Refresh or check tenant permissions before proceeding." : availability.offerings === "loading" ? "The workspace is retrieving active offerings." : "Activate a course offering before registering students. Draft, closed, completed and cancelled offerings are not eligible for new enrolments."}</p></div></section>}
    {selectedOffering && <>
      <section className="gradebook-metrics">
        <article className="panel metric-card"><span>ACTIVE ENROLMENTS</span><strong>{selectedRegisterReady ? enrollments.length : "—"}</strong><small>{selectedRegisterReady ? selectedOffering.code : "Register not verified"}</small></article>
        <article className="panel metric-card"><span>AVAILABLE STUDENT RECORDS</span><strong>{availability.students === "ready" ? students.length : "—"}</strong><small>{availability.students === "ready" ? "Active tenant student resources" : "Not verified"}</small></article>
        <article className="panel metric-card"><span>OFFERING STATUS</span><strong>ACTIVE</strong><small>{selectedOffering.academicTermId}</small></article>
      </section>
      <section className="panel">
        <div className="panel-head"><div><h3>Register a student</h3><p>{selectedOffering.code} · {selectedOffering.title}</p></div></div>
        <form className="form-panel" onSubmit={submitEnrollment}>
          <div className="form-grid"><label>Student record<select required disabled={availability.students !== "ready"} value={studentId} onChange={event => setStudentId(event.target.value)}>
            <option value="">Select an active student</option>
            {students.map(item => <option key={item.resourceId} value={item.resourceId}>{item.displayName}</option>)}
          </select></label></div>
          <div className="form-actions"><button type="submit" className="btn primary" disabled={saving || !selectedStudent || !registrationReady}>Register enrolment</button></div>
          <p className="inline-note">The server verifies the active student record, active course offering, tenant boundary and one-active-enrolment-per-student rule. Student resource identifiers are not returned in the enrolment list.</p>
        </form>
      </section>
      {withdrawal && <form className="form-panel" onSubmit={withdrawEnrollment}>
        <h3>Withdraw {withdrawal.displayName}</h3>
        <label>Withdrawal reason (5–500 characters)<textarea required minLength={5} maxLength={500} value={withdrawalReason} onChange={event => setWithdrawalReason(event.target.value)}/></label>
        <div className="form-actions"><button type="submit" className="btn primary" disabled={saving || withdrawalReason.trim().length < 5}>Confirm withdrawal</button>
          <button type="button" className="btn secondary" onClick={() => {setWithdrawal(null);setWithdrawalReason("");}}>Cancel</button></div>
      </form>}
      <section className="panel">
        <div className="panel-head"><div><h3>Active enrolment register</h3><p role="status" aria-live="polite">{selectedRegisterReady ? `Showing ${visible.length} of ${enrollments.length} active record(s) for ${selectedOffering.code}` : `Register unavailable or unverified for ${selectedOffering.code}`}</p></div>
          <button type="button" className="btn secondary" disabled={loading} onClick={() => void loadEnrollments(selectedOffering._id)}>Refresh register</button></div>
        <div className="table-scroll"><table className="data-table"><caption className="sr-only">Active enrolment register for the selected course offering, showing student display name, enrolment reference, registration update, status and available action</caption><thead><tr><th scope="col">Student</th><th scope="col">Enrolment reference</th><th scope="col">Registered</th><th scope="col">Status</th><th scope="col">Action</th></tr></thead>
          <tbody>{selectedRegisterReady && visible.map(item => <tr key={item.resourceId}><td>{item.displayName}</td><td><code>{item.resourceId}</code></td>
            <td>{new Date(item.updatedAt).toLocaleString()}</td><td><span className="pill green">ACTIVE</span></td>
            <td><button type="button" className="text-button" disabled={saving} onClick={() => {setWithdrawal(item);setWithdrawalReason("");}}>Withdraw</button></td></tr>)}
            {!selectedRegisterReady && !selectedRegisterUnavailable && <tr><td colSpan={5}>Loading active enrolments…</td></tr>}
            {selectedRegisterUnavailable && <tr><td colSpan={5}>The active enrolment register is unavailable or could not be verified. No empty result is assumed.</td></tr>}
            {selectedRegisterReady && visible.length === 0 && <tr><td colSpan={5}>No active enrolments are registered for this offering.</td></tr>}</tbody></table></div>
      </section>
    </>}
    {loading && <div className="panel loading" role="status">Loading students, active offerings and enrolment records…</div>}
  </div>;
}
