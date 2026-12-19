import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { isAcademicCourseCatalog, isAcademicProgramList, isCurriculumList, isCurriculumMutationResult, isFacultyResourceList } from "./curriculum-contract.mjs";
import { buildCurriculumDraftPayload } from "./curriculum-input.mjs";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
type Program = { resourceId: string; displayName: string; parentResourceId?: string };
type Course = { _id: string; code: string; title: string; credits: number; status: string };
type Faculty = { resourceId: string; displayName: string };
type Requirement = { courseId: string; requirementType: "required" | "elective"; credits: number; groupCode?: string };
type Curriculum = { _id: string; programId: string; version: number; title: string; description?: string; effectiveFrom: string; effectiveTo?: string | null; requirements: Requirement[]; status: "draft" | "published" | "retired"; updatedAt: string; publishedAt?: string; retirementReason?: string };
type RequirementDraft = { courseId: string; requirementType: "required" | "elective"; groupCode: string };

export default function CurriculumWorkspace({ request }: { request: ApiRequest }) {
  const sequence = useRef(0);
  const mutationSequence = useRef(0);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [curricula, setCurricula] = useState<Curriculum[]>([]);
  const [programId, setProgramId] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [availability, setAvailability] = useState({ programs: "idle" as "idle" | "loading" | "ready" | "unauthorized" | "unavailable", courses: "idle" as "idle" | "loading" | "ready" | "unauthorized" | "unavailable", faculties: "idle" as "idle" | "loading" | "ready" | "unauthorized" | "unavailable", curricula: "idle" as "idle" | "loading" | "ready" | "unauthorized" | "unavailable" });
  const [query, setQuery] = useState("");
  const [showProgramForm, setShowProgramForm] = useState(false);
  const [programCode, setProgramCode] = useState("");
  const [programName, setProgramName] = useState("");
  const [facultyId, setFacultyId] = useState("");
  const [showCurriculumForm, setShowCurriculumForm] = useState(false);
  const [editing, setEditing] = useState<Curriculum | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [effectiveFrom, setEffectiveFrom] = useState("");
  const [effectiveTo, setEffectiveTo] = useState("");
  const [requirements, setRequirements] = useState<RequirementDraft[]>([{ courseId: "", requirementType: "required", groupCode: "" }]);
  const [action, setAction] = useState<{ kind: "publish" | "retire"; record: Curriculum } | null>(null);
  const [reason, setReason] = useState("");

  const loadBase = useCallback(async (): Promise<boolean> => {
    const current = ++sequence.current;
    setLoading(true); setMessage("");
    setAvailability(state => ({ ...state, programs: "loading", courses: "loading", faculties: "loading" }));
    const [programResult, courseResult, facultyResult] = await Promise.allSettled([
      request<unknown>("/academic/resources?resourceType=academic_program&status=active&limit=100"),
      request<unknown>("/academic/courses?status=active&limit=100"),
      request<unknown>("/academic/resources?resourceType=faculty&status=active&limit=100")
    ]);
    if (current !== sequence.current) return false;
    const programItems = programResult.status === "fulfilled" && isAcademicProgramList(programResult.value) ? programResult.value.items : null;
    const courseItems = courseResult.status === "fulfilled" && isAcademicCourseCatalog(courseResult.value) ? courseResult.value.items : null;
    const facultyItems = facultyResult.status === "fulfilled" && isFacultyResourceList(facultyResult.value) ? facultyResult.value.items : null;
    const status = (result: PromiseSettledResult<unknown>, valid: boolean) =>
      valid ? "ready" as const : result.status === "rejected" && result.reason instanceof Error && result.reason.message === "AUTH" ? "unauthorized" as const : "unavailable" as const;
    const programsState = status(programResult, programItems !== null);
    const coursesState = status(courseResult, courseItems !== null);
    const facultiesState = status(facultyResult, facultyItems !== null);
    setAvailability(state => ({ ...state, programs: programsState, courses: coursesState, faculties: facultiesState }));
    if (programItems) {
      setPrograms(programItems);
      setProgramId(currentProgramId => currentProgramId && !programItems.some(item => item.resourceId === currentProgramId) ? "" : currentProgramId);
    } else { setPrograms([]); setProgramId(""); }
    if (courseItems) setCourses(courseItems); else setCourses([]);
    if (facultyItems) setFaculties(facultyItems); else setFaculties([]);
    const failures = [
      programsState !== "ready" ? "Academic programme records are unavailable or could not be verified." : "",
      coursesState !== "ready" ? "The active course catalogue is unavailable or could not be verified." : "",
      facultiesState !== "ready" ? "Active faculty records are unavailable or could not be verified." : ""
    ].filter(Boolean);
    setMessage(failures.join(" "));
    setLoading(false);
    return programsState === "ready" && coursesState === "ready" && facultiesState === "ready";
  }, [request]);

  const loadCurricula = useCallback(async (id: string): Promise<boolean> => {
    if (!id) { setCurricula([]); setAvailability(state => ({ ...state, curricula: "idle" })); return true; }
    const current = ++sequence.current;
    setLoading(true); setMessage("");
    setAvailability(state => ({ ...state, curricula: "loading" }));
    try {
      const result: unknown = await request<unknown>("/academic/programs/" + encodeURIComponent(id) + "/curricula");
      if (current !== sequence.current) return false;
      if (!isCurriculumList(result, id)) throw new Error("INVALID_RESPONSE");
      setCurricula(result.items);
      setAvailability(state => ({ ...state, curricula: "ready" }));
      return true;
    } catch (error) {
      if (current !== sequence.current) return false;
      setCurricula([]);
      setAvailability(state => ({ ...state, curricula: error instanceof Error && error.message === "AUTH" ? "unauthorized" : "unavailable" }));
      setMessage(error instanceof Error && error.message === "AUTH" ? "You do not have permission to review this programme's curriculum." :
        error instanceof Error && error.message === "INVALID_RESPONSE" ? "Curriculum history failed validation and was not displayed." :
        error instanceof Error ? error.message : "Curriculum versions could not be loaded.");
      return false;
    } finally { if (current === sequence.current) setLoading(false); }
  }, [request]);

  useEffect(() => {
    const clearProtectedCurriculumState = () => {
      sequence.current += 1;
      mutationSequence.current += 1;
      setPrograms([]);
      setCourses([]);
      setFaculties([]);
      setCurricula([]);
      setProgramId("");
      setAvailability({ programs: "idle", courses: "idle", faculties: "idle", curricula: "idle" });
      setQuery("");
      setShowProgramForm(false);
      setProgramCode("");
      setProgramName("");
      setFacultyId("");
      setShowCurriculumForm(false);
      setEditing(null);
      setTitle("");
      setDescription("");
      setEffectiveFrom("");
      setEffectiveTo("");
      setRequirements([{ courseId: "", requirementType: "required", groupCode: "" }]);
      setAction(null);
      setReason("");
      setSaving(false);
      setLoading(false);
      setMessage("");
    };
    const handleTenantChange = () => {
      clearProtectedCurriculumState();
      void loadBase();
    };
    const handleSessionExpired = () => {
      clearProtectedCurriculumState();
      setAvailability({ programs: "unauthorized", courses: "unauthorized", faculties: "unauthorized", curricula: "unauthorized" });
      setMessage("Your session has expired. Sign in again to manage academic programmes and curricula.");
    };
    window.addEventListener("ulms:tenant-context-changed", handleTenantChange);
    window.addEventListener("ulms:session-expired", handleSessionExpired);
    void loadBase();
    return () => {
      clearProtectedCurriculumState();
      window.removeEventListener("ulms:tenant-context-changed", handleTenantChange);
      window.removeEventListener("ulms:session-expired", handleSessionExpired);
    };
  }, [loadBase]);
  useEffect(() => { void loadCurricula(programId); return () => { mutationSequence.current += 1; }; }, [programId, loadCurricula]);

  const selectedProgram = programs.find(item => item.resourceId === programId);
  const courseById = useMemo(() => new Map(courses.map(course => [course._id, course])), [courses]);
  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return curricula.filter(item => !q || [item.title, item.description ?? "", item.status, String(item.version)].join(" ").toLocaleLowerCase().includes(q));
  }, [curricula, query]);
  const requiredCredits = (items: Requirement[]) => items.filter(item => item.requirementType === "required").reduce((sum, item) => sum + item.credits, 0);
  const totalCredits = (items: Requirement[]) => items.reduce((sum, item) => sum + item.credits, 0);

  function resetCurriculumForm() {
    setShowCurriculumForm(false); setEditing(null); setTitle(""); setDescription("");
    setEffectiveFrom(""); setEffectiveTo(""); setRequirements([{ courseId: "", requirementType: "required", groupCode: "" }]);
  }
  function beginCreate() { resetCurriculumForm(); setShowCurriculumForm(true); }
  function beginEdit(item: Curriculum) {
    if (item.status !== "draft") return;
    setEditing(item); setTitle(item.title); setDescription(item.description ?? "");
    setEffectiveFrom(item.effectiveFrom); setEffectiveTo(item.effectiveTo ?? "");
    setRequirements(item.requirements.map(req => ({ courseId: req.courseId, requirementType: req.requirementType, groupCode: req.groupCode ?? "" })));
    setShowCurriculumForm(true);
  }
  function addRequirement() {
    if (requirements.length >= 500) return;
    setRequirements(current => [...current, { courseId: "", requirementType: "required", groupCode: "" }]);
  }
  function updateRequirement(index: number, patch: Partial<RequirementDraft>) {
    setRequirements(current => current.map((item, i) => i === index ? { ...item, ...patch } : item));
  }
  function removeRequirement(index: number) {
    setRequirements(current => current.length <= 1 ? current : current.filter((_, i) => i !== index));
  }

  async function submitProgram(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!programCode.trim() || !programName.trim() || !facultyId) return;
    const mutation = ++mutationSequence.current;
    setSaving(true); setMessage("");
    try {
      const id = programCode.trim().toUpperCase();
      await request("/academic/resources", { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ resourceType: "academic_program", resourceId: id, displayName: programName.trim(),
          parentResourceType: "faculty", parentResourceId: facultyId }) });
      if (mutation !== mutationSequence.current) return;
      const refreshed = await loadBase();
      if (mutation !== mutationSequence.current) return;
      setProgramId(id); setShowProgramForm(false); setProgramCode(""); setProgramName(""); setFacultyId("");
      setMessage(refreshed
        ? "Academic programme registered. Create its first curriculum version."
        : "The programme registration was accepted, but the programme and course registries could not be refreshed. Reload before continuing.");
    } catch (error) {
      if (mutation !== mutationSequence.current) return;
      setMessage(error instanceof Error ? error.message : "Academic programme could not be registered."); }
    finally { if (mutation === mutationSequence.current) setSaving(false); }
  }

  async function submitCurriculum(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!programId) return;
    let body: ReturnType<typeof buildCurriculumDraftPayload>;
    try {
      body = buildCurriculumDraftPayload({ title, description, effectiveFrom, effectiveTo,
        requirements: requirements.map(item => ({ courseId: item.courseId, requirementType: item.requirementType, groupCode: item.groupCode })) }, courses);
    } catch (error) {
      const code = error instanceof Error ? error.message : "";
      setMessage(code === "CURRICULUM_TITLE_INVALID" ? "Curriculum title must contain 2–160 characters."
        : code === "CURRICULUM_DESCRIPTION_INVALID" ? "Curriculum description must not exceed 2,000 characters."
        : code === "CURRICULUM_DATE_RANGE_INVALID" ? "Enter real calendar dates and ensure the effective end is not before the start."
        : code === "CURRICULUM_COURSE_SELECTION_INVALID" ? "Choose a different active course for every curriculum requirement."
        : code === "CURRICULUM_ELECTIVE_GROUP_INVALID" ? "Every elective must belong to a 2–32 character group code."
        : "Check the curriculum requirements and active course catalogue.");
      return;
    }
    const mutation = ++mutationSequence.current;
    setSaving(true); setMessage("");
    try {
      const saved: unknown = await request<unknown>(editing
        ? "/academic/programs/" + encodeURIComponent(programId) + "/curricula/" + encodeURIComponent(editing._id)
        : "/academic/programs/" + encodeURIComponent(programId) + "/curricula",
      { method: editing ? "PATCH" : "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify(editing ? { ...body, expectedUpdatedAt: editing.updatedAt } : body) });
      if (!isCurriculumMutationResult(saved, programId, body, editing?._id, "draft")) {
        throw new Error("The curriculum save response failed programme, version identity, payload and draft-state validation. Reload before assuming the curriculum was saved.");
      }
      if (mutation !== mutationSequence.current) return;
      resetCurriculumForm();
      const refreshed = await loadCurricula(programId);
      if (mutation !== mutationSequence.current) return;
      setMessage(refreshed
        ? editing ? "Draft curriculum version updated." : "Draft curriculum version created."
        : "The curriculum save was accepted, but the programme's curriculum register could not be refreshed. Reload before continuing.");
    } catch (error) {
      if (mutation !== mutationSequence.current) return;
      setMessage(error instanceof Error ? error.message : "Curriculum version could not be saved."); }
    finally { if (mutation === mutationSequence.current) setSaving(false); }
  }

  async function confirmAction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!action || !reason.trim() && action.kind === "retire") return;
    const mutation = ++mutationSequence.current;
    setSaving(true); setMessage("");
    try {
      const updated: unknown = await request<unknown>("/academic/programs/" + encodeURIComponent(programId) + "/curricula/" + encodeURIComponent(action.record._id) + "/" + action.kind,
        { method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ expectedUpdatedAt: action.record.updatedAt, ...(action.kind === "retire" ? { reason: reason.trim() } : {}) }) });
      const expectedStatus = action.kind === "publish" ? "published" : "retired";
      const expected = action.kind === "retire" ? { retirementReason: reason.trim() } : {};
      if (!isCurriculumMutationResult(updated, programId, expected, action.record._id, expectedStatus)) {
        throw new Error("The curriculum lifecycle response failed programme, version identity and requested-state validation. Reload before assuming the action completed.");
      }
      if (mutation !== mutationSequence.current) return;
      setAction(null); setReason("");
      const refreshed = await loadCurricula(programId);
      if (mutation !== mutationSequence.current) return;
      setMessage(refreshed
        ? action.kind === "publish" ? "Curriculum version published." : "Curriculum version retired."
        : "The curriculum lifecycle request was accepted, but the programme's curriculum register could not be refreshed. Reload before taking another action.");
    } catch (error) {
      if (mutation !== mutationSequence.current) return;
      setMessage(error instanceof Error ? error.message : "Curriculum lifecycle action failed."); }
    finally { if (mutation === mutationSequence.current) setSaving(false); }
  }

  return <div className="workspace-stack">
    <section className="panel">
      <div className="panel-head"><div><p className="eyebrow">ACADEMIC STRUCTURE</p><h2>Programmes & curriculum</h2>
        <p>Register academic programmes and govern immutable curriculum versions against the active course catalogue.</p></div>
        <button type="button" className="btn primary" disabled={availability.faculties !== "ready"} onClick={() => setShowProgramForm(value => !value)}>Register programme</button>
      </div>
      <div className="form-grid">
        <label>Academic programme<select disabled={availability.programs !== "ready"} value={programId} onChange={event => setProgramId(event.target.value)}>
          <option value="">Select a programme</option>{programs.map(program => <option key={program.resourceId} value={program.resourceId}>{program.displayName} · {program.resourceId}</option>)}
        </select></label>
        <button type="button" className="btn secondary" disabled={loading} onClick={() => void loadBase()}>Refresh programmes & courses</button>
      </div>
      {showProgramForm && <form className="form-panel" onSubmit={submitProgram}>
        <h3>Register an academic programme</h3>
        <div className="form-grid">
          <label>Programme code<input required minLength={2} maxLength={32} pattern="[A-Z0-9_-]+" value={programCode} onChange={event => setProgramCode(event.target.value.toUpperCase())}/></label>
          <label>Programme name<input required minLength={2} maxLength={200} value={programName} onChange={event => setProgramName(event.target.value)}/></label>
          <label>Faculty<select required disabled={availability.faculties !== "ready"} value={facultyId} onChange={event => setFacultyId(event.target.value)}><option value="">Select active faculty</option>{faculties.map(faculty => <option key={faculty.resourceId} value={faculty.resourceId}>{faculty.displayName} · {faculty.resourceId}</option>)}
          </select></label>
        </div>
        <p className="inline-note">Programme registration requires a registered active faculty resource in this tenant. If a faculty is missing, register it through the institutional resource registry first.</p>
        <div className="form-actions"><button className="btn primary" type="submit" disabled={saving || availability.faculties !== "ready" || !facultyId}>Register programme</button><button className="btn secondary" type="button" onClick={() => setShowProgramForm(false)}>Cancel</button></div>
      </form>}
    </section>
    {message && <div className="alert" role="status">{message}</div>}
    {(availability.programs === "unavailable" || availability.programs === "unauthorized" || availability.courses === "unavailable" || availability.courses === "unauthorized" || availability.faculties === "unavailable" || availability.faculties === "unauthorized" || availability.curricula === "unavailable" || availability.curricula === "unauthorized") && <div className="alert" role="status">{[availability.programs !== "ready" && availability.programs !== "idle" && availability.programs !== "loading" ? "Programme registry unavailable or access denied." : "", availability.courses !== "ready" && availability.courses !== "idle" && availability.courses !== "loading" ? "Course catalogue unavailable or access denied." : "", availability.faculties !== "ready" && availability.faculties !== "idle" && availability.faculties !== "loading" ? "Faculty registry unavailable or access denied." : "", availability.curricula === "unavailable" || availability.curricula === "unauthorized" ? "Selected programme curriculum history unavailable or access denied." : ""].filter(Boolean).join(" ")} A failed response is not treated as an empty registry.</div>}
    {!selectedProgram && <section className="panel"><div className="empty"><h3>{availability.programs === "loading" ? "Loading academic programmes" : availability.programs === "unavailable" || availability.programs === "unauthorized" ? "Academic programme registry unavailable" : "Select an academic programme"}</h3><p>{availability.programs === "unavailable" || availability.programs === "unauthorized" ? "The programme registry did not return a verified response. Refresh or check tenant permissions." : "Curriculum versions are scoped to one registered programme in the active tenant."}</p></div></section>}
    {selectedProgram && <>
      <section className="gradebook-metrics" aria-label="Curriculum summary">
        <article className="panel metric-card"><span>CURRICULUM VERSIONS</span><strong>{availability.curricula === "ready" ? curricula.length : "—"}</strong><small>{availability.curricula === "ready" ? "Immutable programme history" : "History not verified"}</small></article>
        <article className="panel metric-card"><span>PUBLISHED VERSION</span><strong>{curricula.find(item => item.status === "published")?.version ?? "—"}</strong><small>At most one published version</small></article>
        <article className="panel metric-card"><span>ACTIVE COURSES</span><strong>{availability.courses === "ready" ? courses.length : "—"}</strong><small>{availability.courses === "ready" ? "Available for curriculum composition" : "Catalogue not verified"}</small></article>
      </section>
      <section className="panel">
        <div className="panel-head"><div><h3>{selectedProgram.displayName}</h3><p>Programme {selectedProgram.resourceId} · {curricula.length} curriculum version(s)</p></div>
          <button type="button" className="btn primary" disabled={availability.courses !== "ready" || courses.length === 0} onClick={beginCreate}>Create curriculum version</button></div>
        <div className="form-grid"><label>Search versions<input value={query} onChange={event => setQuery(event.target.value)} placeholder="Title, status or version"/></label></div>
        {showCurriculumForm && <form className="form-panel" onSubmit={submitCurriculum}>
          <h3>{editing ? "Edit draft curriculum" : "Create curriculum version"}</h3>
          <div className="form-grid">
            <label>Curriculum title<input required minLength={2} maxLength={160} value={title} onChange={event => setTitle(event.target.value)}/></label>
            <label>Effective from<input required type="date" value={effectiveFrom} onChange={event => setEffectiveFrom(event.target.value)}/></label>
            <label>Effective to<input type="date" value={effectiveTo} min={effectiveFrom || undefined} onChange={event => setEffectiveTo(event.target.value)}/></label>
            <label className="span-2">Description<textarea maxLength={2000} value={description} onChange={event => setDescription(event.target.value)}/></label>
          </div>
          <div className="panel-head"><div><h4>Curriculum course requirements</h4><p>Course credit values are taken from the active course catalogue and rechecked by the API.</p></div>
            <button type="button" className="btn secondary" disabled={requirements.length >= 500} onClick={addRequirement}>Add course</button></div>
          {requirements.map((item, index) => <div className="form-grid" key={index}>
            <label>Course<select required disabled={availability.courses !== "ready"} value={item.courseId} onChange={event => updateRequirement(index, { courseId: event.target.value })}>
              <option value="">Select active course</option>{courses.map(course => <option key={course._id} value={course._id}>{course.code} · {course.title} ({course.credits} credits)</option>)}
            </select></label>
            <label>Requirement<select value={item.requirementType} onChange={event => updateRequirement(index, { requirementType: event.target.value as RequirementDraft["requirementType"], groupCode: event.target.value === "required" ? "" : item.groupCode })}>
              <option value="required">Required</option><option value="elective">Elective</option></select></label>
            {item.requirementType === "elective" && <label>Elective group<input required pattern="[A-Z0-9_-]{2,32}" value={item.groupCode} onChange={event => updateRequirement(index, { groupCode: event.target.value.toUpperCase() })}/></label>}
            <button type="button" className="btn secondary" disabled={requirements.length <= 1} onClick={() => removeRequirement(index)}>Remove</button>
          </div>)}
          <div className="inline-note">{availability.courses === "ready" ? <>Required credits: {requiredCredits(requirements.map(item => ({ ...item, credits: courseById.get(item.courseId)?.credits ?? 0 })))} · Total listed credits: {totalCredits(requirements.map(item => ({ ...item, credits: courseById.get(item.courseId)?.credits ?? 0 })))}</> : "Credit totals unavailable until the active course catalogue is verified."}</div>
          <div className="form-actions"><button type="submit" className="btn primary" disabled={saving || availability.courses !== "ready" || courses.length === 0}>Save draft version</button>
            <button type="button" className="btn secondary" disabled={saving} onClick={resetCurriculumForm}>Cancel</button></div>
        </form>}
        {action && <form className="form-panel" onSubmit={confirmAction}><h3>{action.kind === "publish" ? "Publish curriculum version" : "Retire curriculum version"}</h3>
          {action.kind === "retire" && <label>Retirement reason<textarea required minLength={5} maxLength={500} value={reason} onChange={event => setReason(event.target.value)}/></label>}
          <p className="inline-note">Published versions are immutable. Retire the current published version before publishing its successor.</p>
          <div className="form-actions"><button className="btn primary" type="submit" disabled={saving || (action.kind === "retire" && reason.trim().length < 5)}>Confirm {action.kind}</button>
            <button className="btn secondary" type="button" onClick={() => {setAction(null);setReason("");}}>Cancel</button></div>
        </form>}
        <div className="table-scroll"><table className="data-table"><caption className="sr-only">Programme curriculum versions with effective period, course requirements, required credits, lifecycle status and available actions</caption><thead><tr><th scope="col">Version</th><th scope="col">Curriculum</th><th scope="col">Effective</th><th scope="col">Courses</th><th scope="col">Required credits</th><th scope="col">Status</th><th scope="col">Actions</th></tr></thead>
          <tbody>{availability.curricula === "ready" && visible.map(item => <tr key={item._id}><td>v{item.version}</td><td>{item.title}<small>{item.description}</small></td>
            <td>{item.effectiveFrom}{item.effectiveTo ? " – " + item.effectiveTo : " onward"}</td><td>{item.requirements.length}</td>
            <td>{requiredCredits(item.requirements)}</td><td><span className={"pill " + (item.status === "published" ? "green" : item.status === "retired" ? "amber" : "")}>{item.status}</span></td>
            <td>{item.status === "draft" ? <><button type="button" className="text-button" onClick={() => beginEdit(item)}>Edit</button>
              <button type="button" className="text-button" disabled={!!curricula.find(other => other.status === "published")} onClick={() => setAction({ kind: "publish", record: item })}>Publish</button></> :
              item.status === "published" ? <button type="button" className="text-button" onClick={() => setAction({ kind: "retire", record: item })}>Retire</button> : <span className="muted">Immutable</span>}</td></tr>)}
            {availability.curricula === "loading" && <tr><td colSpan={7}>Loading programme curriculum history…</td></tr>}
            {(availability.curricula === "unavailable" || availability.curricula === "unauthorized") && <tr><td colSpan={7}>Curriculum history unavailable or unverified. No empty result is assumed.</td></tr>}
            {availability.curricula === "ready" && visible.length === 0 && <tr><td colSpan={7}>No curriculum versions match this programme and search.</td></tr>}</tbody></table></div>
      </section>
    </>}
    {loading && <div className="panel loading" role="status">Loading academic programme and curriculum records…</div>}
  </div>;
}
