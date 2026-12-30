import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { buildLibraryCatalogPayload, isLibraryCatalogList, isLibraryCatalogRecord, mergeConfirmedLibraryCatalogRecord, LIBRARY_MATERIAL_TYPES } from "./library-catalog-contract.mjs";
import LibraryDigitalResourcesWorkspace from "./LibraryDigitalResourcesWorkspace";
import { DataTable, FeedbackPanel, FormField, MetricCard, PageHeader, SectionCard, StatusBadge } from "./ui/Primitives";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
type LibraryRecord = {
  _id: string; tenantId: string; accessionNumber: string; title: string; creators: string[];
  materialType: typeof LIBRARY_MATERIAL_TYPES[number]; isbn?: string; subjects: string[];
  publicationYear?: number; status: "active" | "withdrawn"; createdAt: string; updatedAt: string;
};
type LoadState = "loading" | "ready" | "unauthorized" | "unavailable";

const materialLabels: Record<string, string> = {
  book: "Book", journal: "Journal", thesis: "Thesis", media: "Media", digital: "Digital resource"
};

export default function LibraryWorkspace({ request }: { request: ApiRequest }) {
  const loadSequence = useRef(0);
  const mutationSequence = useRef(0);
  const [rows, setRows] = useState<LibraryRecord[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [query, setQuery] = useState("");
  const [materialType, setMaterialType] = useState("all");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [submittedType, setSubmittedType] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [accessionNumber, setAccessionNumber] = useState("");
  const [title, setTitle] = useState("");
  const [creators, setCreators] = useState("");
  const [newMaterialType, setNewMaterialType] = useState<typeof LIBRARY_MATERIAL_TYPES[number]>("book");
  const [isbn, setIsbn] = useState("");
  const [subjects, setSubjects] = useState("");
  const [publicationYear, setPublicationYear] = useState("");

  const load = useCallback(async () => {
    const sequence = ++loadSequence.current;
    setState("loading");
    setMessage("");
    const params = new URLSearchParams({ limit: "100" });
    if (submittedQuery) params.set("query", submittedQuery);
    if (submittedType !== "all") params.set("materialType", submittedType);
    try {
      const result: unknown = await request("/library/catalog?" + params.toString());
      if (sequence !== loadSequence.current) return;
      if (!isLibraryCatalogList(result)) throw new Error("INVALID_RESPONSE");
      setRows(result.items as LibraryRecord[]);
      setState("ready");
    } catch (error) {
      if (sequence !== loadSequence.current) return;
      setRows([]);
      setState(error instanceof Error && error.message === "AUTH" ? "unauthorized" : "unavailable");
      setMessage(error instanceof Error && error.message === "AUTH"
        ? "Your account does not have permission to read the library catalogue."
        : error instanceof Error && error.message === "INVALID_RESPONSE"
          ? "The library API returned an invalid response. No records were displayed."
          : "The library catalogue is unavailable. Check the active institution and API connectivity.");
    }
  }, [request, submittedQuery, submittedType]);

  useEffect(() => {
    const clearTenantData = () => {
      loadSequence.current += 1;
      mutationSequence.current += 1;
      setRows([]);
      setSaving(false);
      setFormOpen(false);
      setAccessionNumber("");
      setTitle("");
      setCreators("");
      setIsbn("");
      setSubjects("");
      setPublicationYear("");
      setMessage("Institution changed. Protected catalogue data was cleared before reloading.");
      void load();
    };
    const expireSession = () => {
      loadSequence.current += 1;
      mutationSequence.current += 1;
      setRows([]);
      setSaving(false);
      setFormOpen(false);
      setState("unauthorized");
      setMessage("Your session expired. Sign in again to access library catalogue records.");
    };
    window.addEventListener("ulms:tenant-context-changed", clearTenantData);
    window.addEventListener("ulms:session-expired", expireSession);
    void load();
    return () => {
      loadSequence.current += 1;
      mutationSequence.current += 1;
      window.removeEventListener("ulms:tenant-context-changed", clearTenantData);
      window.removeEventListener("ulms:session-expired", expireSession);
    };
  }, [load]);

  async function create(event: FormEvent) {
    event.preventDefault();
    let payload: ReturnType<typeof buildLibraryCatalogPayload>;
    try {
      payload = buildLibraryCatalogPayload({
        accessionNumber, title, creators: creators.split(/[,\n]/), materialType: newMaterialType,
        isbn, subjects: subjects.split(/[,\n]/), publicationYear
      });
    } catch (error) {
      const code = error instanceof Error ? error.message : "";
      setMessage(code === "ACCESSION_INVALID" ? "Enter a unique accession number using 2–64 letters, numbers or . _ / - characters."
        : code === "TITLE_INVALID" ? "Enter a title of 1–240 characters."
        : code === "CREATORS_INVALID" ? "Enter no more than 20 creator names, each no longer than 160 characters."
        : code === "MATERIAL_TYPE_INVALID" ? "Choose a supported material type."
        : code === "ISBN_INVALID" ? "Check the ISBN format."
        : code === "SUBJECTS_INVALID" ? "Enter no more than 30 subject labels, each no longer than 80 characters."
        : code === "YEAR_INVALID" ? "Enter a valid publication year."
        : "Check the catalogue record fields.");
      return;
    }
    const mutation = ++mutationSequence.current;
    setSaving(true);
    setMessage("");
    try {
      const created: unknown = await request("/library/catalog", { method: "POST", body: JSON.stringify(payload) });
      if (mutation !== mutationSequence.current) return;
      if (!isLibraryCatalogRecord(created) || created.accessionNumber !== payload.accessionNumber || created.title !== payload.title || created.status !== "active") {
        throw new Error("The created catalogue record failed identity and active-state validation.");
      }
      setFormOpen(false);
      setAccessionNumber(""); setTitle(""); setCreators(""); setIsbn(""); setSubjects(""); setPublicationYear("");
      setSubmittedQuery(""); setSubmittedType("all"); setQuery(""); setMaterialType("all");
      // The POST response is already a validated server confirmation. Preserve it immediately so
      // a transient GET failure cannot turn a successful create into an apparent failure/retry.
      setRows(current => mergeConfirmedLibraryCatalogRecord(current, created) as LibraryRecord[]);
      setState("ready");
      try {
        const refreshed: unknown = await request("/library/catalog?limit=100");
        if (mutation !== mutationSequence.current) return;
        if (!isLibraryCatalogList(refreshed)) throw new Error("INVALID_RESPONSE");
        setRows(refreshed.items as LibraryRecord[]);
        setMessage("Catalogue record saved and confirmed in the refreshed tenant catalogue.");
      } catch (refreshError) {
        if (mutation !== mutationSequence.current) return;
        setMessage(refreshError instanceof Error && refreshError.message === "AUTH"
          ? "Catalogue record was saved and confirmed by the server, but your current session cannot refresh the catalogue. Sign in again before continuing."
          : "Catalogue record was saved and confirmed by the server. The catalogue refresh failed; the confirmed record remains visible. Retry the catalogue load before continuing.");
      }
    } catch (error) {
      if (mutation !== mutationSequence.current) return;
      setMessage(error instanceof Error && error.message === "AUTH"
        ? "You are not authorized to create library catalogue records."
        : error instanceof Error ? error.message : "The catalogue record could not be saved or verified.");
    } finally {
      if (mutation === mutationSequence.current) setSaving(false);
    }
  }

  function search(event: FormEvent) {
    event.preventDefault();
    loadSequence.current += 1;
    setSubmittedQuery(query.trim());
    setSubmittedType(materialType);
  }

  return <section className="library-workspace">
    <PageHeader eyebrow="UNIVERSITY SERVICES · LIBRARY" title="Library catalogue" description="Search and register tenant-owned books, journals, theses, media and digital resources." actions={<button type="button" className="btn primary" onClick={() => setFormOpen(value => !value)} disabled={state === "unauthorized"}>{formOpen ? "Close form" : "Add catalogue record"}</button>} status={<StatusBadge variant={state === "ready" ? "success" : state === "unauthorized" ? "danger" : "neutral"}>{state === "ready" ? "Connected" : state === "unauthorized" ? "Access restricted" : state === "loading" ? "Loading" : "Unavailable"}</StatusBadge>} />
    <div className="ulms-dashboard-grid ulms-dashboard-grid-3">
      <MetricCard label="Loaded records" value={rows.length} context="Current authorized search result" />
      <MetricCard label="Material types" value={LIBRARY_MATERIAL_TYPES.length} context="Supported catalogue categories" />
      <MetricCard label="Tenant scope" value="Active institution" context="Server-enforced tenant context" />
    </div>
    {message && <FeedbackPanel kind={message.includes("not authorized") || message.includes("permission") || message.includes("expired") ? "denied" : "info"} title="Library catalogue" message={message} />}
    {state === "loading" && <FeedbackPanel kind="loading" title="Loading catalogue" message="Retrieving records from the active institution. No sample records are substituted." />}
    {state === "unavailable" && <FeedbackPanel kind="error" title="Catalogue unavailable" message={message || "The catalogue could not be loaded."} action={<button type="button" className="btn secondary" onClick={() => void load()}>Retry</button>} />}
    {state === "unauthorized" && <FeedbackPanel kind="denied" title="Access restricted" message={message || "Your current role cannot access the catalogue."} />}
    {formOpen && <SectionCard title="Register a catalogue record" description="The accession number must be unique within the active institution."><form className="ulms-form-grid" onSubmit={create}>
      <FormField id="library-accession" label="Accession number" required><input required minLength={2} maxLength={64} value={accessionNumber} onChange={event => setAccessionNumber(event.target.value)} placeholder="LIB-000123" /></FormField>
      <FormField id="library-title" label="Title" required><input required maxLength={240} value={title} onChange={event => setTitle(event.target.value)} /></FormField>
      <FormField id="library-creators" label="Creators" hint="Separate names with commas or new lines."><textarea value={creators} onChange={event => setCreators(event.target.value)} /></FormField>
      <FormField id="library-material" label="Material type" required><select value={newMaterialType} onChange={event => { const selected = event.target.value; if (LIBRARY_MATERIAL_TYPES.includes(selected as typeof LIBRARY_MATERIAL_TYPES[number])) setNewMaterialType(selected as typeof LIBRARY_MATERIAL_TYPES[number]); }}>{LIBRARY_MATERIAL_TYPES.map(type => <option key={type} value={type}>{materialLabels[type]}</option>)}</select></FormField>
      <FormField id="library-isbn" label="ISBN" hint="Optional."><input value={isbn} onChange={event => setIsbn(event.target.value)} maxLength={17} /></FormField>
      <FormField id="library-subjects" label="Subjects" hint="Separate labels with commas or new lines."><textarea value={subjects} onChange={event => setSubjects(event.target.value)} /></FormField>
      <FormField id="library-year" label="Publication year"><input inputMode="numeric" value={publicationYear} onChange={event => setPublicationYear(event.target.value)} /></FormField>
      <div className="ulms-form-actions"><button type="submit" className="btn primary" disabled={saving}>{saving ? "Saving…" : "Save catalogue record"}</button></div>
    </form></SectionCard>}
    <SectionCard title="Catalogue records" description="Only active records returned by the authenticated tenant-scoped API are displayed." actions={<span>{rows.length} loaded</span>}>
      <form className="catalog-toolbar" onSubmit={search}>
        <label className="catalog-search">Search<input type="search" value={query} onChange={event => setQuery(event.target.value)} maxLength={120} placeholder="Title, accession, creator or subject" /></label>
        <label>Material type<select value={materialType} onChange={event => setMaterialType(event.target.value)}><option value="all">All types</option>{LIBRARY_MATERIAL_TYPES.map(type => <option key={type} value={type}>{materialLabels[type]}</option>)}</select></label>
        <button type="submit" className="btn secondary" disabled={state === "unauthorized"}>Search</button>
      </form>
      {state === "ready" && <DataTable caption="Library catalogue records" rowKey={row => row._id} rows={rows} emptyMessage="No catalogue records match this search." columns={[
        { key: "accession", header: "Accession", render: row => <strong>{row.accessionNumber}</strong> },
        { key: "title", header: "Title", render: row => <span>{row.title}{row.publicationYear ? <small> · {row.publicationYear}</small> : null}</span> },
        { key: "creators", header: "Creators", render: row => row.creators.join(", ") || "Not recorded" },
        { key: "type", header: "Type", render: row => materialLabels[row.materialType] },
        { key: "subjects", header: "Subjects", render: row => row.subjects.join(", ") || "Not recorded" }
      ]} />}
      {state === "ready" && rows.length === 100 && <p role="status">Showing the first 100 matches. The API does not expose pagination yet; additional records may exist.</p>}
    </SectionCard>
    <LibraryDigitalResourcesWorkspace request={request} />
  </section>;
}
