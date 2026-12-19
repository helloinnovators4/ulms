import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { isAcademicProgramList } from "./curriculum-contract.mjs";
import { isAdmissionApplication, isAdmissionApplicationList, isAdmissionsIntake, isAdmissionsIntakeList, type AdmissionApplication, type AdmissionsIntake } from "./admissions-contract.mjs";
import { normalizeAdmissionsApplicationInput, normalizeAdmissionsIntakeInput } from "./admissions-input.mjs";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
type Program = { resourceId: string; displayName: string };

export default function AdmissionsWorkspace({ request }: { request: ApiRequest }) {
  const sequence = useRef(0);
  const mutationSequence = useRef(0);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [intakes, setIntakes] = useState<AdmissionsIntake[]>([]);
  const [applications, setApplications] = useState<AdmissionApplication[]>([]);
  const [provisionedStudentRecords, setProvisionedStudentRecords] = useState<Record<string, string>>({});
  const [myApplications, setMyApplications] = useState<AdmissionApplication[]>([]);
  const [loading, setLoading] = useState(false);
  const [availability, setAvailability] = useState({ programs: false, intakes: false, applications: false, myApplications: false });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [programId, setProgramId] = useState("");
  const [intakeId, setIntakeId] = useState("");
  const [applicantName, setApplicantName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [qualificationCode, setQualificationCode] = useState("");
  const [qualificationScore, setQualificationScore] = useState("0");
  const [intakeCode, setIntakeCode] = useState("");
  const [intakeName, setIntakeName] = useState("");
  const [opensAt, setOpensAt] = useState("");
  const [closesAt, setClosesAt] = useState("");
  const [minimumScore, setMinimumScore] = useState("50");
  const [acceptedCodes, setAcceptedCodes] = useState("DIPLOMA,DEGREE");
  const [selected, setSelected] = useState<AdmissionApplication | null>(null);
  const [decision, setDecision] = useState<"accepted" | "rejected">("accepted");
  const [decisionReason, setDecisionReason] = useState("");
  const [withdrawalTarget, setWithdrawalTarget] = useState<AdmissionApplication | null>(null);
  const [withdrawalReason, setWithdrawalReason] = useState("");
  const [filterIntake, setFilterIntake] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [applicationQuery, setApplicationQuery] = useState("");

  const load = useCallback(async (): Promise<{ intakes: boolean; applications: boolean; myApplications: boolean }> => {
    const current = ++sequence.current;
    setLoading(true); setMessage("");
    const [programResult, intakeResult, applicationResult, selfResult] = await Promise.allSettled([
      request<unknown>("/admissions/programs?limit=100"),
      request<unknown>("/admissions/intakes?limit=100"),
      request<unknown>("/admissions/applications?limit=100"),
      request<unknown>("/admissions/me/applications?limit=100")
    ]);
    const programs = programResult.status === "fulfilled" && isAcademicProgramList(programResult.value) ? programResult.value.items : [];
    const intakes = intakeResult.status === "fulfilled" && isAdmissionsIntakeList(intakeResult.value) ? intakeResult.value.items : [];
    const applications = applicationResult.status === "fulfilled" && isAdmissionApplicationList(applicationResult.value) ? applicationResult.value.items : [];
    const myApplications = selfResult.status === "fulfilled" && isAdmissionApplicationList(selfResult.value) ? selfResult.value.items : [];
    const programsValid = programResult.status === "fulfilled" && isAcademicProgramList(programResult.value);
    const intakesValid = intakeResult.status === "fulfilled" && isAdmissionsIntakeList(intakeResult.value);
    const applicationsValid = applicationResult.status === "fulfilled" && isAdmissionApplicationList(applicationResult.value);
    const myApplicationsValid = selfResult.status === "fulfilled" && isAdmissionApplicationList(selfResult.value);
    if (current !== sequence.current) return { intakes: false, applications: false, myApplications: false };
    setAvailability({ programs: programsValid, intakes: intakesValid, applications: applicationsValid, myApplications: myApplicationsValid });
    setPrograms(programs);
    setIntakes(intakes);
    setApplications(applications);
    setMyApplications(myApplications);
    const unavailable = [programsValid, intakesValid, applicationsValid, myApplicationsValid].some(valid => !valid);
    if (unavailable) setMessage("Some admissions views are unavailable or failed response validation. Each panel requires its own tenant-scoped permission; available views remain usable.");
    setLoading(false);
    return { intakes: intakesValid, applications: applicationsValid, myApplications: myApplicationsValid };
  }, [request]);

  useEffect(() => {
    const clearWorkspace = () => {
      sequence.current += 1;
      mutationSequence.current += 1;
      setPrograms([]);
      setIntakes([]);
      setApplications([]);
      setProvisionedStudentRecords({});
      setMyApplications([]);
      setSelected(null);
      setWithdrawalTarget(null);
      setWithdrawalReason("");
      // A tenant or authenticated-subject transition invalidates every draft
      // and selection derived from the previous security context.
      setProgramId("");
      setIntakeId("");
      setApplicantName("");
      setContactEmail("");
      setQualificationCode("");
      setQualificationScore("0");
      setIntakeCode("");
      setIntakeName("");
      setOpensAt("");
      setClosesAt("");
      setMinimumScore("50");
      setAcceptedCodes("DIPLOMA,DEGREE");
      setDecision("accepted");
      setDecisionReason("");
      setFilterIntake("");
      setFilterStatus("all");
      setApplicationQuery("");
      setSaving(false);
    };
    const handleTenantChange = () => {
      clearWorkspace();
      setAvailability({ programs: false, intakes: false, applications: false, myApplications: false });
      setLoading(true);
      setMessage("Institution changed. Reloading admissions records and programme options for the active institution.");
      void load();
    };
    const handleSessionExpired = () => {
      clearWorkspace();
      setLoading(false);
      setAvailability({ programs: false, intakes: false, applications: false, myApplications: false });
      setMessage("Your session has expired. Sign in again to view or manage admissions records.");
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

  const selectedProgram = programs.find(program => program.resourceId === programId);
  const visibleApplications = useMemo(() => {
    const query = applicationQuery.trim().toLocaleLowerCase();
    return applications.filter(item =>
      (!filterIntake || item.intakeId === filterIntake) &&
      (filterStatus === "all" || item.status === filterStatus) &&
      (!query || [item.applicantName, item.contactEmail, item.qualificationCode, item._id].some(value => value.toLocaleLowerCase().includes(query)))
    );
  }, [applications, filterIntake, filterStatus, applicationQuery]);
  const openIntakes = intakes.filter(item => item.status === "open");
  const programLabel = (id: string) => programs.find(program => program.resourceId === id)?.displayName ?? `Programme reference ${id}`;
  const intakeLabel = (id: string) => { const intake = intakes.find(item => item._id === id); return intake ? `${intake.code} · ${intake.name}` : `Intake reference ${id}`; };

  async function createIntake(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    let payload: ReturnType<typeof normalizeAdmissionsIntakeInput>;
    try {
      payload = normalizeAdmissionsIntakeInput({
        programId, code: intakeCode, name: intakeName, opensAt, closesAt,
        minimumQualificationScore: minimumScore, acceptedQualificationCodes: acceptedCodes
      });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Check the admissions intake details.");
      return;
    }
    const mutation = ++mutationSequence.current;
    setSaving(true); setMessage("");
    try {
      const created: unknown = await request("/admissions/intakes", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!isAdmissionsIntake(created) || created.programId !== payload.programId || created.code !== payload.code || created.status !== "draft") {
        throw new Error("The created intake response failed validation. Refresh intakes before assuming the intake was created.");
      }
      if (mutation !== mutationSequence.current) return;
      setIntakeCode(""); setIntakeName("");
      const refreshed = await load();
      if (mutation !== mutationSequence.current) return;
      setMessage(refreshed.intakes ? "Draft admissions intake created. Open it only after confirming the published application window." : "The intake was created, but the refreshed intake list could not be verified. Refresh before retrying.");
    } catch (error) {
      if (mutation !== mutationSequence.current) return;
      setMessage(error instanceof Error ? error.message : "The intake could not be created."); }
    finally { if (mutation === mutationSequence.current) setSaving(false); }
  }

  async function intakeAction(item: AdmissionsIntake, action: "open" | "close") {
    const mutation = ++mutationSequence.current;
    setSaving(true); setMessage("");
    try {
      const updated: unknown = await request("/admissions/intakes/" + encodeURIComponent(item._id) + "/" + action, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ expectedUpdatedAt: item.updatedAt })
      });
      if (!isAdmissionsIntake(updated) || updated._id !== item._id || updated.status !== action) {
        throw new Error("The intake lifecycle response failed validation. Refresh intakes before assuming the action completed.");
      }
      if (mutation !== mutationSequence.current) return;
      const refreshed = await load();
      if (mutation !== mutationSequence.current) return;
      setMessage(refreshed.intakes ? (action === "open" ? "Admissions intake opened." : "Admissions intake closed.") : "The intake action was accepted, but the refreshed intake state could not be verified. Refresh before retrying.");
    } catch (error) {
      if (mutation !== mutationSequence.current) return;
      setMessage(error instanceof Error ? error.message : "The intake could not be updated."); }
    finally { if (mutation === mutationSequence.current) setSaving(false); }
  }

  async function submitApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    let payload: ReturnType<typeof normalizeAdmissionsApplicationInput>;
    try {
      payload = normalizeAdmissionsApplicationInput({
        intakeId, applicantName, contactEmail, qualificationCode, qualificationScore
      });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Check the application details.");
      return;
    }
    const mutation = ++mutationSequence.current;
    setSaving(true); setMessage("");
    try {
      const created: unknown = await request("/admissions/applications", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!isAdmissionApplication(created) || created.intakeId !== payload.intakeId ||
          created.contactEmail !== payload.contactEmail.toLocaleLowerCase() || created.status !== "submitted") {
        throw new Error("The submitted application response failed validation. Refresh your applications before retrying.");
      }
      if (mutation !== mutationSequence.current) return;
      setApplicantName(""); setContactEmail(""); setQualificationCode(""); setQualificationScore("0");
      const refreshed = await load();
      if (mutation !== mutationSequence.current) return;
      setMessage(refreshed.myApplications ? "Application submitted. The server evaluated the configured qualification criteria." : "The application was submitted, but your refreshed application list could not be verified. Refresh before retrying.");
    } catch (error) {
      if (mutation !== mutationSequence.current) return;
      setMessage(error instanceof Error ? error.message : "The application could not be submitted."); }
    finally { if (mutation === mutationSequence.current) setSaving(false); }
  }

  async function startReview(item: AdmissionApplication) {
    const mutation = ++mutationSequence.current;
    setSaving(true); setMessage("");
    try {
      const reviewed: unknown = await request("/admissions/applications/" + encodeURIComponent(item._id) + "/review", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ expectedUpdatedAt: item.updatedAt })
      });
      if (!isAdmissionApplication(reviewed) || reviewed._id !== item._id || reviewed.status !== "under_review") {
        throw new Error("The review response failed validation. Refresh the reviewer queue before assuming review started.");
      }
      if (mutation !== mutationSequence.current) return;
      const refreshed = await load();
      if (mutation !== mutationSequence.current) return;
      setMessage(refreshed.applications ? "Application moved into review." : "The review request was accepted, but the refreshed reviewer queue could not be verified. Refresh before retrying.");
    } catch (error) {
      if (mutation !== mutationSequence.current) return;
      setMessage(error instanceof Error ? error.message : "Review could not be started."); }
    finally { if (mutation === mutationSequence.current) setSaving(false); }
  }

  async function submitDecision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || decisionReason.trim().length < 5) return;
    const mutation = ++mutationSequence.current;
    setSaving(true); setMessage("");
    try {
      const decided: unknown = await request("/admissions/applications/" + encodeURIComponent(selected._id) + "/decision", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ expectedUpdatedAt: selected.updatedAt, decision, reason: decisionReason.trim() })
      });
      if (!isAdmissionApplication(decided) || decided._id !== selected._id || decided.status !== decision ||
          decided.decisionReason !== decisionReason.trim()) {
        throw new Error("The admission decision response failed validation. Refresh the reviewer queue before assuming the decision was recorded.");
      }
      if (mutation !== mutationSequence.current) return;
      setSelected(null); setDecisionReason("");
      const refreshed = await load();
      if (mutation !== mutationSequence.current) return;
      setMessage(refreshed.applications ? (decision === "accepted" ? "Admission decision recorded with a reason and audit event. Student identity, tenant membership, student record and enrolment provisioning have not been completed; the admissions-to-student handoff remains pending." : "Admission rejection recorded with a reason and audit event.") : "The decision was accepted, but the refreshed reviewer queue could not be verified. Refresh before retrying.");
    } catch (error) {
      if (mutation !== mutationSequence.current) return;
      setMessage(error instanceof Error ? error.message : "The admission decision could not be recorded."); }
    finally { if (mutation === mutationSequence.current) setSaving(false); }
  }


  async function provisionStudent(item: AdmissionApplication) {
    const mutation = ++mutationSequence.current;
    setSaving(true); setMessage("");
    try {
      const result: unknown = await request(
        "/admissions/applications/" + encodeURIComponent(item._id) + "/provision-student",
        { method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ expectedUpdatedAt: item.updatedAt }) }
      );
      if (!result || typeof result !== "object" ||
          (result as { applicationId?: unknown }).applicationId !== item._id ||
          (result as { programId?: unknown }).programId !== item.programId ||
          (result as { provisioned?: unknown }).provisioned !== true ||
          typeof (result as { studentResourceId?: unknown }).studentResourceId !== "string" ||
          !(result as { studentResourceId: string }).studentResourceId.trim() ||
          typeof (result as { alreadyProvisioned?: unknown }).alreadyProvisioned !== "boolean") {
        throw new Error("The student provisioning response failed validation. Refresh before assuming the hand-off completed.");
      }
      if (mutation !== mutationSequence.current) return;
      const provisioned = result as { studentResourceId: string; alreadyProvisioned: boolean };
      setProvisionedStudentRecords(current => ({ ...current, [item._id]: provisioned.studentResourceId }));
      const refreshed = await load();
      if (mutation !== mutationSequence.current) return;
      setMessage(!refreshed.applications
        ? "Student provisioning was accepted, but the refreshed reviewer queue could not be verified. Refresh before retrying."
        : provisioned.alreadyProvisioned
          ? "This applicant is already linked to an active student record in the selected programme; the verified hand-off status is now retained with the application."
          : "Student record and authenticated student identity link were created transactionally. The hand-off status is retained with the application. Course enrolment remains a separate student-controlled workflow.");
    } catch (error) {
      if (mutation !== mutationSequence.current) return;
      setMessage(error instanceof Error && error.message === "AUTH" ? "Provisioning requires a valid authenticated session, admissions.application.provision permission and the applicant’s active student tenant membership." : error instanceof Error ? error.message : "The accepted applicant could not be provisioned as a student.");
    } finally {
      if (mutation === mutationSequence.current) setSaving(false);
    }
  }

  async function withdraw(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!withdrawalTarget || withdrawalReason.trim().length < 5 || withdrawalReason.trim().length > 500) return;
    const item = withdrawalTarget;
    const mutation = ++mutationSequence.current;
    setSaving(true); setMessage("");
    try {
      const withdrawn: unknown = await request("/admissions/applications/" + encodeURIComponent(item._id) + "/withdraw", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ expectedUpdatedAt: item.updatedAt, reason: withdrawalReason.trim() })
      });
      if (!isAdmissionApplication(withdrawn) || withdrawn._id !== item._id || withdrawn.status !== "withdrawn" ||
          withdrawn.withdrawalReason !== withdrawalReason.trim()) {
        throw new Error("The withdrawal response failed validation. Refresh your applications before assuming withdrawal completed.");
      }
      if (mutation !== mutationSequence.current) return;
      setWithdrawalTarget(null); setWithdrawalReason("");
      const refreshed = await load();
      if (mutation !== mutationSequence.current) return;
      setMessage(refreshed.myApplications ? "Application withdrawn with your reason recorded." : "The withdrawal was accepted, but the refreshed application list could not be verified. Refresh before retrying.");
    } catch (error) {
      if (mutation !== mutationSequence.current) return;
      setMessage(error instanceof Error ? error.message : "The application could not be withdrawn."); }
    finally { if (mutation === mutationSequence.current) setSaving(false); }
  }

  return <div className="workspace-stack">
    <section className="panel">
      <div className="panel-head"><div><p className="eyebrow">ACADEMIC JOURNEY</p><h2>Admissions & applicants</h2>
        <p>Configure programme intakes, accept applications, verify eligibility and record reasoned admission decisions.</p></div>
        <button type="button" className="btn secondary" disabled={loading || saving} onClick={() => void load()}>Refresh</button></div>
      <p className="inline-note" role="note">An accepted decision is not itself a student account. Authorized reviewers can create the tenant student record and identity link only after the applicant has an active student tenant membership. Identity-provider account creation and role grants remain governed by the identity workflow; course enrolment remains a separate student-controlled step.</p>
      <div className="gradebook-metrics">
        <article className="panel metric-card"><span>OPEN INTAKES</span><strong>{availability.intakes ? openIntakes.length : "—"}</strong><small>Application windows</small></article>
        <article className="panel metric-card"><span>APPLICATIONS IN REVIEW</span><strong>{availability.applications ? applications.filter(item => item.status === "under_review").length : "—"}</strong><small>Reviewer queue</small></article>
        <article className="panel metric-card"><span>MY APPLICATIONS</span><strong>{availability.myApplications ? myApplications.length : "—"}</strong><small>Authenticated account only</small></article>
      </div>
    </section>
    {message && <div className="alert" role="status">{message}</div>}
    <section className="panel">
      <div className="panel-head"><div><h3>Admissions intake register</h3><p>Intakes are tenant-scoped and tied to an active academic programme.</p></div></div>
      <form className="form-panel" onSubmit={createIntake}>
        <div className="form-grid">
          <label>Active programme<select required value={programId} onChange={event => setProgramId(event.target.value)}><option value="">Select programme</option>{programs.map(program => <option key={program.resourceId} value={program.resourceId}>{program.displayName}</option>)}</select></label>
          <label>Intake code<input required minLength={2} maxLength={32} pattern="[A-Z0-9_-]+" value={intakeCode} onChange={event => setIntakeCode(event.target.value.toUpperCase())} placeholder="2027-INTAKE-A"/></label>
          <label>Intake name<input required minLength={3} maxLength={160} value={intakeName} onChange={event => setIntakeName(event.target.value)} placeholder="September 2027 admissions"/></label>
          <label>Applications open<input type="datetime-local" required value={opensAt} onChange={event => setOpensAt(event.target.value)}/></label>
          <label>Applications close<input type="datetime-local" required min={opensAt||undefined} value={closesAt} onChange={event => setClosesAt(event.target.value)}/></label>
          <label>Minimum qualification score<input type="number" min="0" max="100" step="0.01" required value={minimumScore} onChange={event => setMinimumScore(event.target.value)}/></label>
          <label>Accepted qualification codes<input required value={acceptedCodes} onChange={event => setAcceptedCodes(event.target.value)} placeholder="DIPLOMA,DEGREE"/></label>
        </div>
        <div className="form-actions"><button type="submit" className="btn primary" disabled={saving || !selectedProgram}>Create draft intake</button></div>
        <p className="inline-note">Eligibility is evaluated against the minimum score and accepted qualification codes configured on the intake. These are explicit intake rules, not a substitute for institution-specific credential verification.</p>
      </form>
      <div className="table-scroll"><table className="data-table"><caption className="sr-only">Admissions intake register with programme, application window, eligibility rules, status and available actions</caption><thead><tr><th scope="col">Programme</th><th scope="col">Intake</th><th scope="col">Application window</th><th scope="col">Eligibility rule</th><th scope="col">Status</th><th scope="col">Action</th></tr></thead>
        <tbody>{intakes.map(item => <tr key={item._id}><td>{programs.find(program => program.resourceId === item.programId)?.displayName ?? item.programId}</td>
          <td><strong>{item.code}</strong><br/>{item.name}</td><td>{new Date(item.opensAt).toLocaleString()} – {new Date(item.closesAt).toLocaleString()}</td>
          <td>{item.acceptedQualificationCodes.join(", ")} · minimum {item.minimumQualificationScore}</td><td><span className={"pill " + (item.status === "open" ? "green" : item.status === "closed" ? "amber" : "")}>{item.status.toUpperCase()}</span></td>
          <td>{item.status === "draft" ? <button type="button" className="text-button" disabled={saving} onClick={() => void intakeAction(item, "open")}>Open intake</button> : item.status === "open" ? <button type="button" className="text-button" disabled={saving} onClick={() => void intakeAction(item, "close")}>Close intake</button> : <span className="muted">Closed</span>}</td></tr>)}
          {intakes.length === 0 && <tr><td colSpan={6}>{availability.intakes ? "No admissions intakes are available to this account." : "Intake records are unavailable or could not be verified. Refresh before relying on this list."}</td></tr>}</tbody></table></div>
    </section>
    <section className="panel">
      <div className="panel-head"><div><h3>Submit an application</h3><p>Applicant submission is bound to the authenticated tenant account.</p></div></div>
      <form className="form-panel" onSubmit={submitApplication}>
        <div className="form-grid">
          <label>Open intake<select required value={intakeId} onChange={event => setIntakeId(event.target.value)}><option value="">Select an open intake</option>{openIntakes.map(item => <option key={item._id} value={item._id}>{item.code} · {item.name}</option>)}</select></label>
          <label>Applicant full name<input required minLength={2} maxLength={120} value={applicantName} onChange={event => setApplicantName(event.target.value)}/></label>
          <label>Contact email<input type="email" required maxLength={255} value={contactEmail} onChange={event => setContactEmail(event.target.value)}/></label>
          <label>Prior qualification code<input required maxLength={32} pattern="[A-Z0-9][A-Z0-9._-]{1,31}" value={qualificationCode} onChange={event => setQualificationCode(event.target.value.toUpperCase())}/></label>
          <label>Qualification score<input type="number" min="0" max="100" step="0.01" required value={qualificationScore} onChange={event => setQualificationScore(event.target.value)}/></label>
        </div>
        <div className="form-actions"><button type="submit" className="btn primary" disabled={saving || !intakeId}>Submit application</button></div>
      </form>
    </section>
    <section className="panel">
      <div className="panel-head"><div><h3>My applications</h3><p>Only applications belonging to the authenticated subject are returned.</p></div></div>
      <div className="table-scroll"><table className="data-table"><caption className="sr-only">Applications submitted by the authenticated applicant, including programme, eligibility, status and submission date</caption><thead><tr><th scope="col">Applicant</th><th scope="col">Programme / intake</th><th scope="col">Eligibility</th><th scope="col">Status</th><th scope="col">Submitted</th><th scope="col">Action</th></tr></thead>
        <tbody>{myApplications.map(item => <tr key={item._id}><td>{item.applicantName}<br/><small>{item.contactEmail}</small></td><td>{programLabel(item.programId)}<br/><small>{intakeLabel(item.intakeId)}</small></td>
          <td><span className={"pill " + (item.eligibilityStatus === "eligible" ? "green" : "amber")}>{item.eligibilityStatus.toUpperCase()}</span>{item.eligibilityReasons.map(reason => <small key={reason}>{reason}</small>)}</td>
          <td><strong>{item.status.toUpperCase()}</strong>{item.status === "accepted" && <small role="note">{item.studentProvisioned === true ? "Student record and identity link have been provisioned." : "Admission accepted. Student record provisioning requires an active student tenant membership and separate reviewer authorization."}</small>}{item.decisionReason && <small className="decision-reason">Decision: {item.decisionReason}</small>}{item.withdrawalReason && <small className="decision-reason">Withdrawal: {item.withdrawalReason}</small>}{item.decidedAt && <small>Decision recorded {new Date(item.decidedAt).toLocaleString()}</small>}</td><td>{new Date(item.submittedAt).toLocaleString()}</td>
          <td>{["submitted", "under_review"].includes(item.status) ? <button type="button" className="text-button" disabled={saving} onClick={() => { setWithdrawalTarget(item); setWithdrawalReason(""); }}>Withdraw</button> : <span className="muted">No action</span>}</td></tr>)}
          {myApplications.length === 0 && <tr><td colSpan={6}>{availability.myApplications ? "No applications are linked to the authenticated account." : "Your application list is unavailable or could not be verified. Refresh before relying on this list."}</td></tr>}</tbody></table></div>
    </section>
    {withdrawalTarget && <form className="form-panel" onSubmit={withdraw}>
      <div className="panel-head"><div><h3>Withdraw application</h3><p>{programLabel(withdrawalTarget.programId)} · {intakeLabel(withdrawalTarget.intakeId)}</p></div>
        <button type="button" className="close" disabled={saving} onClick={() => setWithdrawalTarget(null)}>×</button></div>
      <label>Reason for withdrawal (5–500 characters)<textarea required minLength={5} maxLength={500} rows={3} value={withdrawalReason} onChange={event => setWithdrawalReason(event.target.value)}/></label>
      <div className="form-actions"><button type="button" className="btn secondary" disabled={saving} onClick={() => setWithdrawalTarget(null)}>Cancel</button><button type="submit" className="btn primary" disabled={saving || withdrawalReason.trim().length < 5 || withdrawalReason.trim().length > 500}>Confirm withdrawal</button></div>
    </form>}
    <section className="panel">
      <div className="panel-head"><div><h3>Admissions review queue</h3><p>Reviewer access is separately permissioned from applicant self-service.</p></div>
        <div className="form-grid"><label>Search reviewer queue<input type="search" value={applicationQuery} onChange={event => setApplicationQuery(event.target.value)} placeholder="Applicant, email, qualification or ID"/></label><label>Intake filter<select value={filterIntake} onChange={event => setFilterIntake(event.target.value)}><option value="">All intakes</option>{intakes.map(item => <option key={item._id} value={item._id}>{item.code}</option>)}</select></label><label>Application status<select value={filterStatus} onChange={event => setFilterStatus(event.target.value)}><option value="all">All statuses</option><option value="submitted">Submitted</option><option value="under_review">Under review</option><option value="accepted">Accepted</option><option value="rejected">Rejected</option><option value="withdrawn">Withdrawn</option></select></label><p className="inline-note" role="status" aria-live="polite">{availability.applications ? `Showing ${visibleApplications.length} of ${applications.length} applications` : "Reviewer queue unavailable or response could not be verified. Refresh before relying on this list."}</p></div></div>
      <div className="table-scroll"><table className="data-table"><caption className="sr-only">Admissions reviewer queue showing applicants, qualifications, eligibility, application status and review actions</caption><thead><tr><th scope="col">Applicant</th><th scope="col">Programme / intake</th><th scope="col">Qualification</th><th scope="col">Eligibility</th><th scope="col">Status</th><th scope="col">Submitted</th><th scope="col">Review action</th></tr></thead>
        <tbody>{visibleApplications.map(item => <tr key={item._id}><td>{item.applicantName}<br/><small>{item.contactEmail}</small></td><td>{programLabel(item.programId)}<br/><small>{intakeLabel(item.intakeId)}</small></td><td>{item.qualificationCode} · {item.qualificationScore}</td>
          <td><span className={"pill " + (item.eligibilityStatus === "eligible" ? "green" : "amber")}>{item.eligibilityStatus.toUpperCase()}</span>{item.eligibilityReasons.map(reason => <small key={reason}>{reason}</small>)}</td>
          <td>{item.status.toUpperCase()}</td><td>{new Date(item.submittedAt).toLocaleString()}</td>
          <td>{item.status === "submitted" ? <button type="button" className="text-button" disabled={saving} onClick={() => void startReview(item)}>Start review</button> :
            item.status === "under_review" ? <button type="button" className="text-button" disabled={saving} onClick={() => {setSelected(item);setDecision("accepted");setDecisionReason("");}}>Record decision</button> : item.status === "accepted" ? (item.studentProvisioned === true ? <span className="muted">Student record and identity link provisioned</span> : provisionedStudentRecords[item._id] ? <span className="muted">Student record provisioned; verifying persisted status…</span> : <button type="button" className="text-button" disabled={saving} onClick={() => void provisionStudent(item)}>Provision student record</button>) : <span className="muted">Final</span>}</td></tr>)}
          {visibleApplications.length === 0 && <tr><td colSpan={7}>{availability.applications ? "No applications are available in the reviewer queue." : "Reviewer queue records are unavailable or could not be verified."}</td></tr>}</tbody></table></div>
    </section>
    {selected && <form className="form-panel" onSubmit={submitDecision}>
      <div className="panel-head"><div><h3>Record admission decision</h3><p>{selected.applicantName} · {selected.eligibilityStatus.toUpperCase()}</p></div>
        <button type="button" className="close" disabled={saving} onClick={() => setSelected(null)}>×</button></div>
      <div className="form-grid"><label>Decision<select value={decision} onChange={event => setDecision(event.target.value as "accepted" | "rejected")}><option value="accepted" disabled={selected.eligibilityStatus !== "eligible"}>Accept</option><option value="rejected">Reject</option></select></label>
        <label>Decision reason (5–500 characters)<textarea required minLength={5} maxLength={500} rows={3} value={decisionReason} onChange={event => setDecisionReason(event.target.value)}/></label></div>
      {selected.eligibilityStatus !== "eligible" && <p className="form-hint">This application is ineligible under the configured intake rules and cannot be accepted.</p>}
      <div className="form-actions"><button type="button" className="btn secondary" onClick={() => setSelected(null)}>Cancel</button><button type="submit" className="btn primary" disabled={saving || decisionReason.trim().length < 5 || (decision === "accepted" && selected.eligibilityStatus !== "eligible")}>Record decision</button></div>
    </form>}
    {loading && <div className="panel loading" role="status">Loading admissions intakes and application records…</div>}
  </div>;
}
