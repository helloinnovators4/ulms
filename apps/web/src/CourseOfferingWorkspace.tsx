import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { isAcademicCourseList, isCourseOfferingList, isAcademicCourseMutationResult, isCourseOfferingMutationResult, isCourseOfferingLifecycleResult, isSingleTenantAcademicRegistryPair, type AcademicCourse, type AcademicCourseOffering } from "./course-offering-contract.mjs";
import { isCalendarList, isOrganizationList } from "./academic-admin-contract.mjs";
import { buildCoursePayload, buildCourseOfferingPayload } from "./course-offering-input.mjs";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
type CalendarTerm = { code: string; name: string; status: string; startDate: string; endDate: string };
type Calendar = { _id: string; name: string; academicYearCode: string; status: string; terms: CalendarTerm[] };
type Organization = { _id: string; code: string; name: string; type: string; parentId: string | null; depth: number; status: string };
type LoadState = "idle" | "loading" | "ready" | "unauthorized" | "unavailable";
type Tab = "courses" | "offerings";
type ActionTarget =
  | { kind: "course-activate" | "course-archive"; record: AcademicCourse }
  | { kind: "offering-activate" | "offering-close" | "offering-complete" | "offering-cancel"; record: AcademicCourseOffering };

const courseStatusLabel: Record<string, string> = { draft: "Draft", active: "Active", archived: "Archived" };
const offeringStatusLabel: Record<string, string> = { draft: "Draft", active: "Active", closed: "Closed", completed: "Completed", cancelled: "Cancelled" };

export default function CourseOfferingWorkspace({ request }: { request: ApiRequest }) {
  const sequence = useRef(0);
  const mutationSequence = useRef(0);
  const [state, setState] = useState<LoadState>("idle");
  const [tab, setTab] = useState<Tab>("courses");
  const [courses, setCourses] = useState<AcademicCourse[]>([]);
  const [offerings, setOfferings] = useState<AcademicCourseOffering[]>([]);
  const [calendars, setCalendars] = useState<Calendar[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [message, setMessage] = useState("");
  const [supportAvailability, setSupportAvailability] = useState({ calendars: "idle" as "idle" | "loading" | "ready" | "unauthorized" | "unavailable", organizations: "idle" as "idle" | "loading" | "ready" | "unauthorized" | "unavailable" });
  const [registryAvailability, setRegistryAvailability] = useState({ courses: "idle" as LoadState, offerings: "idle" as LoadState });
  const [query, setQuery] = useState("");
  const [courseStatus, setCourseStatus] = useState("all");
  const [offeringStatus, setOfferingStatus] = useState("all");
  const [saving, setSaving] = useState(false);
  const [courseFormOpen, setCourseFormOpen] = useState(false);
  const [courseEditing, setCourseEditing] = useState<AcademicCourse | null>(null);
  const [courseCode, setCourseCode] = useState("");
  const [courseTitle, setCourseTitle] = useState("");
  const [courseCredits, setCourseCredits] = useState("3");
  const [courseDescription, setCourseDescription] = useState("");
  const [courseDepartmentId, setCourseDepartmentId] = useState("");
  const [offeringFormOpen, setOfferingFormOpen] = useState(false);
  const [offeringEditing, setOfferingEditing] = useState<AcademicCourseOffering | null>(null);
  const [offeringCode, setOfferingCode] = useState("");
  const [offeringCourseId, setOfferingCourseId] = useState("");
  const [offeringCalendarId, setOfferingCalendarId] = useState("");
  const [offeringTermCode, setOfferingTermCode] = useState("");
  const [offeringOrganizationId, setOfferingOrganizationId] = useState("");
  const [offeringMaxEnrollment, setOfferingMaxEnrollment] = useState("");
  const [actionTarget, setActionTarget] = useState<ActionTarget | null>(null);
  const [actionReason, setActionReason] = useState("");

  const load = useCallback(async (): Promise<boolean> => {
    const current = ++sequence.current;
    setState("loading");
    setMessage("");
    setSupportAvailability({ calendars: "loading", organizations: "loading" });
    setRegistryAvailability({ courses: "loading", offerings: "loading" });
    const [courseResult, offeringResult, calendarResult, rootOrganizationResult] = await Promise.allSettled([
      request<unknown>("/academic/courses?status=all&limit=100"),
      request<unknown>("/academic/course-offerings?status=all&limit=100"),
      request<unknown>("/academic/calendars?limit=100"),
      request<unknown>("/academic/organizations?status=active")
    ]);
    if (current !== sequence.current) return false;
    const coursesValid = courseResult.status === "fulfilled" && isAcademicCourseList(courseResult.value);
    const offeringsValid = offeringResult.status === "fulfilled" && isCourseOfferingList(offeringResult.value);
    const registryTenantConsistent = !(coursesValid && offeringsValid) || isSingleTenantAcademicRegistryPair(courseResult.status === "fulfilled" ? courseResult.value : null, offeringResult.status === "fulfilled" ? offeringResult.value : null);
    const verifiedCourses = coursesValid && registryTenantConsistent;
    const verifiedOfferings = offeringsValid && registryTenantConsistent;
    const calendarsValid = calendarResult.status === "fulfilled" && isCalendarList(calendarResult.value);
    const rootOrganizationsValid = rootOrganizationResult.status === "fulfilled" && isOrganizationList(rootOrganizationResult.value);
    const failureState = (result: PromiseSettledResult<unknown>, valid: boolean) =>
      valid ? "ready" as const : result.status === "rejected" && result.reason instanceof Error && result.reason.message === "AUTH" ? "unauthorized" as const : "unavailable" as const;
    const courseState = failureState(courseResult, verifiedCourses);
    const offeringState = failureState(offeringResult, verifiedOfferings);
    setRegistryAvailability({ courses: courseState, offerings: offeringState });

    if (verifiedCourses && courseResult.status === "fulfilled") setCourses((courseResult.value as { items: AcademicCourse[] }).items);
    else setCourses([]);
    if (verifiedOfferings && offeringResult.status === "fulfilled") setOfferings((offeringResult.value as { items: AcademicCourseOffering[] }).items);
    else setOfferings([]);
    if (calendarResult.status === "fulfilled" && isCalendarList(calendarResult.value)) setCalendars(calendarResult.value as Calendar[]);
    else setCalendars([]);

    let organizationsValid = rootOrganizationsValid;
    let organizationFailure: "unauthorized" | "unavailable" | null = null;
    const allOrganizations: Organization[] = rootOrganizationsValid && rootOrganizationResult.status === "fulfilled"
      ? [...(rootOrganizationResult.value as Organization[])] : [];
    if (!rootOrganizationsValid) organizationFailure = failureState(rootOrganizationResult, false) === "unauthorized" ? "unauthorized" : "unavailable";
    let parents = [...allOrganizations];
    if (organizationsValid) {
      for (let depth = 0; depth < 3 && parents.length; depth += 1) {
        const childResults = await Promise.allSettled(parents.map(parent =>
          request<unknown>("/academic/organizations?parentId=" + encodeURIComponent(parent._id) + "&status=active")
        ));
        if (current !== sequence.current) return false;
        const nextOrganizations: Organization[] = [];
        for (const result of childResults) {
          if (result.status !== "fulfilled" || !isOrganizationList(result.value)) {
            organizationsValid = false;
            organizationFailure = result.status === "rejected" && result.reason instanceof Error && result.reason.message === "AUTH" ? "unauthorized" : "unavailable";
            break;
          }
          for (const child of result.value as Organization[]) {
            if (!allOrganizations.some(existing => existing._id === child._id)) {
              allOrganizations.push(child);
              nextOrganizations.push(child);
            }
          }
        }
        if (!organizationsValid) break;
        parents = nextOrganizations;
      }
    }
    if (current !== sequence.current) return false;
    setOrganizations(organizationsValid ? allOrganizations : []);
    const calendarState = failureState(calendarResult, calendarsValid);
    const organizationState = organizationsValid ? "ready" as const : organizationFailure ?? "unavailable";
    setSupportAvailability({ calendars: calendarState, organizations: organizationState });

    const coreFailures = [
      !registryTenantConsistent ? "The course and course-offering registries returned different tenant identities; both datasets were hidden." : "",
      !verifiedCourses ? "The course catalogue is unavailable or could not be verified." : "",
      !verifiedOfferings ? "The course-offering register is unavailable or could not be verified." : ""
    ].filter(Boolean);
    if (!verifiedCourses || !verifiedOfferings) {
      const unauthorized = [courseState, offeringState].includes("unauthorized");
      // Keep the workspace usable when either primary registry is verified.
      // The unavailable registry is isolated to its own tab instead of blocking
      // the independently verified catalogue/register.
      setState(verifiedCourses || verifiedOfferings ? "ready" : unauthorized ? "unauthorized" : "unavailable");
      setMessage([...coreFailures,
        calendarState !== "ready" ? "Calendar registry unavailable; offering creation is disabled." : "",
        organizationState !== "ready" ? "Organization hierarchy unavailable; organization-dependent actions are disabled." : ""
      ].filter(Boolean).join(" "));
      if (!verifiedCourses) setCourses([]);
      if (!verifiedOfferings) setOfferings([]);
      return false;
    }
    setState("ready");
    setMessage([
      calendarState !== "ready" ? "Published calendar data is unavailable or unverified; new offering creation is disabled." : "",
      organizationState !== "ready" ? "Academic organization hierarchy is unavailable or unverified; organization-dependent create/edit actions are disabled." : ""
    ].filter(Boolean).join(" "));
    return true;
  }, [request]);

  useEffect(() => {
    const invalidatePendingWork = () => {
      sequence.current += 1;
      mutationSequence.current += 1;
    };
    const clearWorkspace = () => {
      setCourses([]);
      setOfferings([]);
      setCalendars([]);
      setOrganizations([]);
      setTab("courses");
      setQuery("");
      setCourseStatus("all");
      setOfferingStatus("all");
      setSaving(false);
      setCourseFormOpen(false);
      setCourseEditing(null);
      setCourseCode("");
      setCourseTitle("");
      setCourseCredits("3");
      setCourseDescription("");
      setCourseDepartmentId("");
      setOfferingFormOpen(false);
      setOfferingEditing(null);
      setOfferingCode("");
      setOfferingCourseId("");
      setOfferingCalendarId("");
      setOfferingTermCode("");
      setOfferingOrganizationId("");
      setOfferingMaxEnrollment("");
      setActionTarget(null);
      setActionReason("");
    };
    const handleTenantChange = () => {
      invalidatePendingWork();
      clearWorkspace();
      setState("loading");
      setMessage("Institution changed. Reloading courses, offerings and academic dependencies for the active institution.");
      void load();
    };
    const handleSessionExpired = () => {
      invalidatePendingWork();
      clearWorkspace();
      setState("unauthorized");
      setRegistryAvailability({ courses: "unauthorized", offerings: "unauthorized" });
      setSupportAvailability({ calendars: "unauthorized", organizations: "unauthorized" });
      setMessage("Your session has expired. Sign in again to access course and offering records.");
    };
    window.addEventListener("ulms:tenant-context-changed", handleTenantChange);
    window.addEventListener("ulms:session-expired", handleSessionExpired);
    void load();
    return () => {
      invalidatePendingWork();
      window.removeEventListener("ulms:tenant-context-changed", handleTenantChange);
      window.removeEventListener("ulms:session-expired", handleSessionExpired);
    };
  }, [load]);

  const activeCourses = useMemo(() => courses.filter(course => course.status === "active"), [courses]);
  const activeCalendars = useMemo(() => calendars.filter(calendar => calendar.status === "published"), [calendars]);
  const activeOrganizations = useMemo(() => organizations.filter(org => org.status === "active"), [organizations]);
  const selectedCalendar = activeCalendars.find(calendar => calendar._id === offeringCalendarId);
  const availableTerms = selectedCalendar?.terms.filter(term => term.status === "scheduled" || term.status === "active") ?? [];
  const organizationById = useMemo(() => new Map(organizations.map(org => [org._id, org])), [organizations]);
  const courseById = useMemo(() => new Map(courses.map(course => [course._id, course])), [courses]);

  const visibleCourses = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    return courses.filter(course => (courseStatus === "all" || course.status === courseStatus) &&
      [course.code, course.title, course.description ?? "", course._id].join(" ").toLocaleLowerCase().includes(normalized));
  }, [courses, courseStatus, query]);

  const visibleOfferings = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    return offerings.filter(offering => (offeringStatus === "all" || offering.status === offeringStatus) &&
      [offering.code, offering.title, offering.academicTermId, offering._id,
        courseById.get(offering.courseId ?? "")?.code ?? "",
        organizationById.get(offering.organizationId ?? "")?.name ?? ""].join(" ").toLocaleLowerCase().includes(normalized));
  }, [offerings, offeringStatus, query, courseById, organizationById]);

  function resetCourseForm() {
    setCourseFormOpen(false);
    setCourseEditing(null);
    setCourseCode("");
    setCourseTitle("");
    setCourseCredits("3");
    setCourseDescription("");
    setCourseDepartmentId("");
  }

  function beginCreateCourse() {
    resetCourseForm();
    setCourseFormOpen(true);
  }

  function beginEditCourse(course: AcademicCourse) {
    setCourseEditing(course);
    setCourseCode(course.code);
    setCourseTitle(course.title);
    setCourseCredits(String(course.credits));
    setCourseDescription(course.description ?? "");
    setCourseDepartmentId(course.departmentId ?? "");
    setCourseFormOpen(true);
  }

  async function submitCourse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    let body: ReturnType<typeof buildCoursePayload>;
    try {
      body = buildCoursePayload({ code: courseCode, title: courseTitle, credits: courseCredits,
        description: courseDescription, departmentId: courseDepartmentId }, courseEditing?.updatedAt);
    } catch (error) {
      const code = error instanceof Error ? error.message : "";
      setMessage(code === "COURSE_CODE_INVALID" ? "Course code must contain 2–64 letters, numbers, underscores or hyphens."
        : code === "COURSE_TITLE_INVALID" ? "Course title must contain 2–160 characters."
        : code === "COURSE_DESCRIPTION_INVALID" ? "Course description must not exceed 2,000 characters."
        : code === "COURSE_CREDITS_INVALID" ? "Course credits must be greater than zero and no more than 60."
        : "Check the selected department and current course version.");
      return;
    }
    const mutation = ++mutationSequence.current;
    setSaving(true);
    setMessage("");
    try {
      const saved: unknown = await request<unknown>(
        courseEditing ? "/academic/courses/" + encodeURIComponent(courseEditing._id) : "/academic/courses",
        { method: courseEditing ? "PATCH" : "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }
      );
      const expectedCourse = Object.fromEntries(Object.entries(body).filter(([key]) => key !== "expectedUpdatedAt"));
      if (!isAcademicCourseMutationResult(saved, expectedCourse) ||
          (courseEditing && saved._id !== courseEditing._id)) {
        throw new Error("The course save response failed identity and payload validation. Reload the course register before assuming the change was saved.");
      }
      if (mutation !== mutationSequence.current) return;
      resetCourseForm();
      const refreshed = await load();
      if (mutation !== mutationSequence.current) return;
      setMessage(refreshed
        ? courseEditing ? "Draft course updated." : "Draft course created. Activate it before creating offerings."
        : "Course save was accepted, but the course and offering registries could not be refreshed. Reload before continuing.");
    } catch (error) {
      if (mutation !== mutationSequence.current) return;
      setMessage(error instanceof Error ? error.message : "The course could not be saved.");
    } finally {
      if (mutation === mutationSequence.current) setSaving(false);
    }
  }

  function resetOfferingForm() {
    setOfferingFormOpen(false);
    setOfferingEditing(null);
    setOfferingCode("");
    setOfferingCourseId("");
    setOfferingCalendarId("");
    setOfferingTermCode("");
    setOfferingOrganizationId("");
    setOfferingMaxEnrollment("");
  }

  function beginCreateOffering() {
    resetOfferingForm();
    setOfferingFormOpen(true);
  }

  function beginEditOffering(offering: AcademicCourseOffering) {
    if (!offering.code || !offering.courseId || !offering.academicTermId || !offering.organizationId || offering.gradebookGuardRevision === undefined) {
      setMessage("This legacy offering reference lacks course, term or organization metadata. It must be reconciled before editing.");
      return;
    }
    const [calendarId, termCode] = (offering.academicTermId ?? "").split(":");
    setOfferingMaxEnrollment(offering.maxEnrollment == null ? "" : String(offering.maxEnrollment));
    setOfferingEditing(offering);
    setOfferingCode(offering.code);
    setOfferingOrganizationId(offering.organizationId);
    setOfferingCourseId(offering.courseId);
    setOfferingCalendarId(calendarId);
    setOfferingTermCode(termCode);
    setOfferingFormOpen(true);
  }

  async function submitOffering(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    let body: ReturnType<typeof buildCourseOfferingPayload>;
    try {
      body = offeringEditing
        ? buildCourseOfferingPayload({ code: offeringCode, organizationId: offeringOrganizationId, maxEnrollment: offeringMaxEnrollment }, offeringEditing.updatedAt)
        : buildCourseOfferingPayload({ code: offeringCode, organizationId: offeringOrganizationId, maxEnrollment: offeringMaxEnrollment,
            courseId: offeringCourseId, calendarId: offeringCalendarId, termCode: offeringTermCode });
    } catch (error) {
      const code = error instanceof Error ? error.message : "";
      setMessage(code === "OFFERING_CODE_INVALID" ? "Offering code must contain 2–64 letters, numbers, underscores or hyphens."
        : code === "OFFERING_CAPACITY_INVALID" ? "Maximum enrollment must be a whole number from 1 to 100,000, or left blank."
        : code === "OFFERING_COURSE_INVALID" ? "Choose a valid active course."
        : code === "OFFERING_CALENDAR_INVALID" ? "Choose a valid published academic calendar."
        : code === "OFFERING_TERM_INVALID" ? "Choose a valid scheduled or active term."
        : "Choose a valid organization and refresh the current offering before editing.");
      return;
    }
    const mutation = ++mutationSequence.current;
    setSaving(true);
    setMessage("");
    try {
      const saved: unknown = await request<unknown>(
        offeringEditing ? "/academic/course-offerings/" + encodeURIComponent(offeringEditing._id) : "/academic/course-offerings",
        { method: offeringEditing ? "PATCH" : "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }
      );
      const expectedOffering = Object.fromEntries(Object.entries(body).filter(([key]) => key !== "expectedUpdatedAt"));
      if (!isCourseOfferingMutationResult(saved, expectedOffering) ||
          (offeringEditing && saved._id !== offeringEditing._id)) {
        throw new Error("The course-offering save response failed identity and payload validation. Reload the offering register before assuming the change was saved.");
      }
      if (mutation !== mutationSequence.current) return;
      resetOfferingForm();
      const refreshed = await load();
      if (mutation !== mutationSequence.current) return;
      setMessage(refreshed
        ? offeringEditing ? "Draft course offering updated." : "Draft course offering created and linked to its academic term."
        : "Course-offering save was accepted, but the academic registries could not be refreshed. Reload before continuing.");
    } catch (error) {
      if (mutation !== mutationSequence.current) return;
      setMessage(error instanceof Error ? error.message : "The course offering could not be saved.");
    } finally {
      if (mutation === mutationSequence.current) setSaving(false);
    }
  }

  async function runAction(target: ActionTarget, reason: string) {
    const isCourse = target.kind.startsWith("course-");
    const id = target.record._id;
    const suffix = target.kind.endsWith("activate") ? "activate" :
      target.kind.endsWith("archive") ? "archive" :
      target.kind.endsWith("close") ? "close" :
      target.kind.endsWith("complete") ? "complete" : "cancel";
    const path = (isCourse ? "/academic/courses/" : "/academic/course-offerings/") + encodeURIComponent(id) + "/" + suffix;
    const body: Record<string, unknown> = { expectedUpdatedAt: target.record.updatedAt };
    if (target.kind === "course-archive" || target.kind === "offering-cancel") body.reason = reason.trim();
    const mutation = ++mutationSequence.current;
    setSaving(true);
    setMessage("");
    try {
      const updated: unknown = await request<unknown>(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const expectedStatus = suffix === "activate" ? "active" : suffix === "archive" ? "archived"
        : suffix === "close" ? "closed" : suffix === "complete" ? "completed" : "cancelled";
      const lifecycleValid = isCourse
        ? isAcademicCourseMutationResult(updated, { _id: id, status: expectedStatus })
        : isCourseOfferingLifecycleResult(updated, id, expectedStatus as AcademicCourseOffering["status"]);
      if (!lifecycleValid) {
        throw new Error("The academic lifecycle response did not confirm the requested record and status. Reload the register before assuming the action completed.");
      }
      if (mutation !== mutationSequence.current) return;
      setActionTarget(null);
      setActionReason("");
      const refreshed = await load();
      if (mutation !== mutationSequence.current) return;
      setMessage(refreshed
        ? suffix === "activate" ? "Record activated." : suffix === "close" ? "Course offering closed." :
          suffix === "complete" ? "Course offering completed." : suffix === "archive" ? "Course archived." : "Course offering cancelled."
        : "The lifecycle request was accepted, but the academic registries could not be refreshed. Reload before taking another action.");
    } catch (error) {
      if (mutation !== mutationSequence.current) return;
      setMessage(error instanceof Error ? error.message : "The academic lifecycle action could not be completed.");
    } finally {
      if (mutation === mutationSequence.current) setSaving(false);
    }
  }

  const actionNeedsReason = actionTarget?.kind === "course-archive" || actionTarget?.kind === "offering-cancel";

  if (state === "loading" || state === "idle") return <section className="panel"><p className="loading">Loading tenant courses, published calendars, organizations and offerings…</p></section>;
  if (state !== "ready") return <section className="panel"><div className="empty"><h2>{state === "unauthorized" ? "Academic access required" : "Course and offering registries unavailable"}</h2><p>{message}</p><button type="button" className="btn secondary" onClick={() => void load()}>Retry</button></div></section>;

  return <section className="course-offering-workspace">
    <div className="panel">
      <div className="panel-head"><div><h2>Courses and course offerings</h2><p>Manage the tenant course catalogue, academic-term placement and offering lifecycle. No sample records are fabricated.</p></div><button type="button" className="btn secondary" disabled={saving} onClick={() => void load()}>Refresh</button></div>
      <div className="row-actions">
        <button type="button" className={tab === "courses" ? "btn primary" : "btn secondary"} onClick={() => {setTab("courses");setQuery("");}}>Course catalogue ({registryAvailability.courses === "ready" ? courses.length : "—"})</button>
        <button type="button" className={tab === "offerings" ? "btn primary" : "btn secondary"} onClick={() => {setTab("offerings");setQuery("");}}>Course offerings ({registryAvailability.offerings === "ready" ? offerings.length : "—"})</button>
      </div>
      {message && <p className="inline-note" role="status">{message}</p>}
      {(registryAvailability.courses === "unavailable" || registryAvailability.courses === "unauthorized" || registryAvailability.offerings === "unavailable" || registryAvailability.offerings === "unauthorized") && <div className="alert" role="status">{[registryAvailability.courses === "unauthorized" ? "Course catalogue access denied." : registryAvailability.courses === "unavailable" ? "Course catalogue unavailable or unverified." : "", registryAvailability.offerings === "unauthorized" ? "Course-offering register access denied." : registryAvailability.offerings === "unavailable" ? "Course-offering register unavailable or unverified." : ""].filter(Boolean).join(" ")} The other registry remains accessible when its own response is verified.</div>}
      {(supportAvailability.calendars === "unavailable" || supportAvailability.calendars === "unauthorized" || supportAvailability.organizations === "unavailable" || supportAvailability.organizations === "unauthorized") && <div className="alert" role="status">{[supportAvailability.calendars !== "ready" ? "Calendar registry unavailable or access denied; new offering creation is disabled." : "", supportAvailability.organizations !== "ready" ? "Organization hierarchy unavailable or access denied; course/offering create and edit actions are disabled." : ""].filter(Boolean).join(" ")} Course and offering records remain available where their own APIs were verified.</div>}
      <div className="calendar-register-filters">
        <label>Search<input aria-label={tab === "courses" ? "Search academic courses" : "Search course offerings"} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search code, title, organization or term…"/></label>
        {tab === "courses"
          ? <label>Status<select aria-label="Filter academic courses by status" value={courseStatus} onChange={event => setCourseStatus(event.target.value)}><option value="all">All statuses</option><option value="draft">Draft</option><option value="active">Active</option><option value="archived">Archived</option></select></label>
          : <label>Status<select aria-label="Filter course offerings by status" value={offeringStatus} onChange={event => setOfferingStatus(event.target.value)}><option value="all">All statuses</option><option value="draft">Draft</option><option value="active">Active</option><option value="closed">Closed</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></label>}
        {(query || (tab === "courses" ? courseStatus !== "all" : offeringStatus !== "all")) && <button type="button" className="btn secondary" onClick={() => { setQuery(""); setCourseStatus("all"); setOfferingStatus("all"); }}>Clear filters</button>}
        <button type="button" className="btn secondary" onClick={tab === "courses" ? beginCreateCourse : beginCreateOffering} disabled={saving || (tab === "courses" ? registryAvailability.courses !== "ready" || supportAvailability.organizations !== "ready" : registryAvailability.offerings !== "ready" || registryAvailability.courses !== "ready" || supportAvailability.calendars !== "ready" || supportAvailability.organizations !== "ready")}>{tab === "courses" ? "Create course" : "Create offering"}</button>
      </div>
    </div>

    {tab === "courses" && <section className="panel">
      <div className="panel-head"><div><h3>Academic course catalogue</h3><p role="status" aria-live="polite">{registryAvailability.courses === "ready" ? `Showing ${visibleCourses.length} of ${courses.length} tenant courses` : "Course catalogue not verified"}</p></div></div>
      {registryAvailability.courses !== "ready" ? <div className="empty"><h3>{registryAvailability.courses === "loading" || registryAvailability.courses === "idle" ? "Loading course catalogue" : registryAvailability.courses === "unauthorized" ? "Course catalogue access denied" : "Course catalogue unavailable"}</h3><p>The course API has not returned a verified response. Refresh or check tenant permissions; no empty catalogue is assumed.</p></div> : visibleCourses.length === 0 ? <div className="empty"><h3>No matching courses</h3><p>Create a draft course, validate its department and activate it before scheduling an offering.</p></div> :
        <div className="table-scroll"><table><caption className="sr-only">Academic course catalogue with credits, department, lifecycle status and available actions</caption><thead><tr><th scope="col">Course</th><th scope="col">Credits</th><th scope="col">Department</th><th scope="col">Status</th><th scope="col">Version</th><th scope="col">Actions</th></tr></thead><tbody>
          {visibleCourses.map(course => <tr key={course._id}>
            <td><strong>{course.title}</strong><small>{course.code}</small>{course.description && <small>{course.description}</small>}</td>
            <td>{course.credits}</td>
            <td>{course.departmentId ? supportAvailability.organizations === "ready" ? organizationById.get(course.departmentId)?.name ?? "Unknown organization" : "Organization registry unavailable" : "—"}</td>
            <td><span className={"pill " + (course.status === "active" ? "green" : course.status === "archived" ? "amber" : "")}>{courseStatusLabel[course.status]}</span></td>
            <td>v{course.version}</td>
            <td>
              {course.status === "draft" && <><button type="button" className="text-button" disabled={saving || supportAvailability.organizations !== "ready"} onClick={() => beginEditCourse(course)}>Edit</button><button type="button" className="text-button" disabled={saving} onClick={() => setActionTarget({kind:"course-activate",record:course})}>Activate</button></>}
              {course.status === "active" && <button type="button" className="text-button muted-action" disabled={saving} onClick={() => {setActionTarget({kind:"course-archive",record:course});setActionReason("");}}>Archive</button>}
            </td>
          </tr>)}
        </tbody></table></div>}
    </section>}

    {tab === "offerings" && <section className="panel">
      <div className="panel-head"><div><h3>Course offering register</h3><p role="status" aria-live="polite">{registryAvailability.offerings === "ready" ? `Showing ${visibleOfferings.length} of ${offerings.length} tenant offerings` : "Course-offering register not verified"}</p></div></div>
      {registryAvailability.offerings !== "ready" ? <div className="empty"><h3>{registryAvailability.offerings === "loading" || registryAvailability.offerings === "idle" ? "Loading course offerings" : registryAvailability.offerings === "unauthorized" ? "Course-offering register access denied" : "Course-offering register unavailable"}</h3><p>The offering API has not returned a verified response. Refresh or check tenant permissions; no empty register is assumed.</p></div> : visibleOfferings.length === 0 ? <div className="empty"><h3>No matching course offerings</h3><p>Create an offering from an active course, a published calendar term and an active academic organization.</p></div> :
        <div className="table-scroll"><table><caption className="sr-only">Academic course offering register with course, academic term, organization, lifecycle status and available actions</caption><thead><tr><th scope="col">Offering</th><th scope="col">Course</th><th scope="col">Academic term</th><th scope="col">Organization</th><th scope="col">Status</th><th scope="col">Actions</th></tr></thead><tbody>
          {visibleOfferings.map(offering => {
            const [calendarId, termCode] = (offering.academicTermId ?? "").split(":");
            const calendar = calendars.find(item => item._id === calendarId);
            const term = calendar?.terms.find(item => item.code === termCode);
            return <tr key={offering._id}>
              <td><strong>{offering.title ?? "Legacy offering reference"}</strong><small>{offering.code ?? "Unconfigured"}</small><small>{offering._id}</small></td>
              <td>{courseById.get(offering.courseId ?? "")?.code ?? offering.courseId ?? "Unlinked course"}</td>
              <td>{(calendar?.name ?? calendarId) || "Term not linked"} · {term?.name ?? termCode}</td>
              <td>{organizationById.get(offering.organizationId ?? "")?.name ?? offering.organizationId ?? "Unlinked organization"}</td>
              <td><span className={"pill " + (offering.status === "active" ? "green" : offering.status === "cancelled" ? "amber" : "")}>{offeringStatusLabel[offering.status]}</span></td>
              <td>
                {offering.code && offering.courseId && offering.academicTermId && offering.organizationId && offering.gradebookGuardRevision !== undefined
                  ? <>{offering.status === "draft" && <><button type="button" className="text-button" disabled={saving || supportAvailability.organizations !== "ready"} onClick={() => beginEditOffering(offering)}>Edit</button><button type="button" className="text-button" disabled={saving} onClick={() => setActionTarget({kind:"offering-activate",record:offering})}>Activate</button><button type="button" className="text-button muted-action" disabled={saving} onClick={() => {setActionTarget({kind:"offering-cancel",record:offering});setActionReason("");}}>Cancel</button></>}
                    {offering.status === "active" && <button type="button" className="text-button" disabled={saving} onClick={() => setActionTarget({kind:"offering-close",record:offering})}>Close</button>}
                    {offering.status === "closed" && <button type="button" className="text-button" disabled={saving} onClick={() => setActionTarget({kind:"offering-complete",record:offering})}>Complete</button>}</>
                  : <span className="muted">Legacy reference — reconcile metadata before lifecycle actions</span>}
              </td>
            </tr>;
          })}
        </tbody></table></div>}
    </section>}

    {courseFormOpen && <form className="panel form-panel" onSubmit={submitCourse}>
      <div className="panel-head"><div><h3>{courseEditing ? "Edit draft course" : "Create academic course"}</h3><p>Courses must be active before they can be placed into a term offering.</p></div><button type="button" className="close" onClick={resetCourseForm}>×</button></div>
      <div className="form-grid">
        <label>Course code<input required minLength={2} maxLength={64} value={courseCode} onChange={event => setCourseCode(event.target.value.toUpperCase())}/></label>
        <label>Course title<input required minLength={2} maxLength={200} value={courseTitle} onChange={event => setCourseTitle(event.target.value)}/></label>
        <label>Credits<input required type="number" min="0.1" max="60" step="0.1" value={courseCredits} onChange={event => setCourseCredits(event.target.value)}/></label>
        <label>Department / faculty<select disabled={supportAvailability.organizations !== "ready"} value={courseDepartmentId} onChange={event => setCourseDepartmentId(event.target.value)}><option value="">No department link</option>{activeOrganizations.filter(org => ["department","school","faculty"].includes(org.type)).map(org=><option key={org._id} value={org._id}>{org.name} · {org.code}</option>)}</select></label>
        <label className="span-2">Description<textarea rows={3} maxLength={2000} value={courseDescription} onChange={event => setCourseDescription(event.target.value)}/></label>
      </div>
      <div className="form-actions"><button type="button" className="btn secondary" onClick={resetCourseForm} disabled={saving}>Cancel</button><button type="submit" className="btn primary" disabled={saving||supportAvailability.organizations!=="ready"||courseTitle.trim().length<2||courseCode.trim().length<2}>{saving?"Saving…":courseEditing?"Save draft course":"Create draft course"}</button></div>
    </form>}

    {offeringFormOpen && <form className="panel form-panel" onSubmit={submitOffering}>
      <div className="panel-head"><div><h3>{offeringEditing ? "Edit draft offering" : "Create course offering"}</h3><p>Only active courses, published academic calendars and active organizations can be selected.</p></div><button type="button" className="close" onClick={resetOfferingForm}>×</button></div>
      <div className="form-grid">
        <label>Offering code<input required minLength={2} maxLength={64} value={offeringCode} onChange={event => setOfferingCode(event.target.value.toUpperCase())}/></label>
        <label>Course<select required disabled={!!offeringEditing} value={offeringCourseId} onChange={event => setOfferingCourseId(event.target.value)}><option value="">Select active course</option>{activeCourses.map(course=><option key={course._id} value={course._id}>{course.code} · {course.title}</option>)}</select></label>
        {!offeringEditing && <>
          <label>Published academic calendar<select required disabled={supportAvailability.calendars !== "ready"} value={offeringCalendarId} onChange={event => {setOfferingCalendarId(event.target.value);setOfferingTermCode("");}}><option value="">Select calendar</option>{activeCalendars.map(calendar=><option key={calendar._id} value={calendar._id}>{calendar.academicYearCode} · {calendar.name}</option>)}</select></label>
          <label>Academic term<select required disabled={!selectedCalendar} value={offeringTermCode} onChange={event => setOfferingTermCode(event.target.value)}><option value="">Select term</option>{availableTerms.map(term=><option key={term.code} value={term.code}>{term.code} · {term.name} ({term.status})</option>)}</select></label>
        </>}
        <label>Maximum enrolment (leave blank for unlimited)<input type="number" min="1" max="100000" step="1" value={offeringMaxEnrollment} onChange={event => setOfferingMaxEnrollment(event.target.value)} /></label>
        <label>Academic organization<select required disabled={supportAvailability.organizations !== "ready"} value={offeringOrganizationId} onChange={event => setOfferingOrganizationId(event.target.value)}><option value="">Select organization</option>{activeOrganizations.map(org=><option key={org._id} value={org._id}>{org.name} · {org.code} ({org.type})</option>)}</select></label>
      </div>
      <div className="form-actions"><button type="button" className="btn secondary" onClick={resetOfferingForm} disabled={saving}>Cancel</button><button type="submit" className="btn primary" disabled={saving||supportAvailability.organizations!=="ready"||(!offeringEditing&&supportAvailability.calendars!=="ready")||!offeringCode.trim()||!offeringOrganizationId||(!offeringEditing&&(!offeringCourseId||!offeringCalendarId||!offeringTermCode))}>{saving?"Saving…":offeringEditing?"Save draft offering":"Create draft offering"}</button></div>
    </form>}

    {actionTarget && <form className="panel form-panel" onSubmit={event => {event.preventDefault();void runAction(actionTarget,actionReason);}}>
      <div className="panel-head"><div><h3>Confirm {actionTarget.kind.replace(/^(course|offering)-/,"").replace("-"," ")} action</h3><p>{actionTarget.record.code} · {actionTarget.record.title}</p></div><button type="button" className="close" onClick={() => {setActionTarget(null);setActionReason("");}}>×</button></div>
      {actionNeedsReason && <label>Reason (5–500 characters)<textarea required minLength={5} maxLength={500} rows={3} value={actionReason} onChange={event => setActionReason(event.target.value)}/></label>}
      <p className="inline-note">{actionTarget.kind === "offering-close" ? "Closing updates the offering guard revision in the same transaction, serializing against Gradebook writes." :
        actionTarget.kind === "offering-complete" ? "Completion is allowed only after the linked academic term is marked completed; the term dependency is then released." :
        actionTarget.kind === "offering-cancel" ? "Only draft offerings can be cancelled. The academic-term dependency is released atomically." :
        actionTarget.kind === "course-archive" ? "Courses with draft, active or closed offerings cannot be archived." :
        "This lifecycle transition is checked against the latest server version."}</p>
      <div className="form-actions"><button type="button" className="btn secondary" onClick={() => {setActionTarget(null);setActionReason("");}} disabled={saving}>Back</button><button type="submit" className="btn primary" disabled={saving||(actionNeedsReason&&actionReason.trim().length<5)}>{saving?"Saving…":"Confirm action"}</button></div>
    </form>}
  </section>;
}
