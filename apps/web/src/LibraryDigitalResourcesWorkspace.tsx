import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { isLibraryCatalogList } from "./library-catalog-contract.mjs";
import { DataTable, FeedbackPanel, FormField, MetricCard, PageHeader, SectionCard, StatusBadge } from "./ui/Primitives";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
type DigitalResource = {
  _id: string; catalogRecordId: string; title: string; description: string;
  resourceUrl: string; licenceName: string; licenceExpiresAt: string | null; status: "active";
};
type CatalogOption = { _id: string; title: string; accessionNumber: string; materialType: string; status: string };
type LoadState = "loading" | "ready" | "unauthorized" | "unavailable";
const isObject = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value);
function isResourceList(value: unknown): value is { items: DigitalResource[]; limit: number } {
  return isObject(value) && Array.isArray(value.items) && typeof value.limit === "number" && Number.isInteger(value.limit) &&
    value.limit >= 1 && value.limit <= 100 && value.items.every(item =>
      isObject(item) && typeof item._id === "string" && typeof item.catalogRecordId === "string" &&
      typeof item.title === "string" && typeof item.description === "string" &&
      typeof item.resourceUrl === "string" && item.resourceUrl.startsWith("https://") &&
      typeof item.licenceName === "string" &&
      (item.licenceExpiresAt === null || typeof item.licenceExpiresAt === "string") &&
      item.status === "active");
}
export default function LibraryDigitalResourcesWorkspace({ request }: { request: ApiRequest }) {
  const loadSequence = useRef(0);
  const mutationSequence = useRef(0);
  const [resources, setResources] = useState<DigitalResource[]>([]);
  const [catalog, setCatalog] = useState<CatalogOption[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [catalogRecordId, setCatalogRecordId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [resourceUrl, setResourceUrl] = useState("");
  const [accessLevel, setAccessLevel] = useState<"open" | "institutional" | "roles">("institutional");
  const [allowedRoles, setAllowedRoles] = useState("student");
  const [licenceName, setLicenceName] = useState("");
  const [licenceExpiresAt, setLicenceExpiresAt] = useState("");

  const load = useCallback(async () => {
    const sequence = ++loadSequence.current;
    setState("loading");
    try {
      const [resourceResult, catalogResult]: [unknown, unknown] = await Promise.all([
        request("/library/digital-resources/available?limit=100"),
        request("/library/catalog?materialType=digital&limit=100")
      ]);
      if (sequence !== loadSequence.current) return false;
      if (!isResourceList(resourceResult) || !isLibraryCatalogList(catalogResult)) throw new Error("INVALID_RESPONSE");
      setResources(resourceResult.items);
      setCatalog((catalogResult.items as CatalogOption[]).filter(item => item.materialType === "digital" && item.status === "active"));
      setState("ready");
      setMessage("");
      return true;
    } catch (error) {
      if (sequence !== loadSequence.current) return false;
      setResources([]);
      setCatalog([]);
      setState(error instanceof Error && error.message === "AUTH" ? "unauthorized" : "unavailable");
      setMessage(error instanceof Error && error.message === "AUTH"
        ? "Your role cannot access digital library resources."
        : error instanceof Error && error.message === "INVALID_RESPONSE"
          ? "The digital library API returned an invalid response. No resources were displayed."
          : "Digital library resources are unavailable for the active institution.");
      return false;
    }
  }, [request]);

  useEffect(() => {
    const clearTenantData = () => {
      loadSequence.current += 1;
      mutationSequence.current += 1;
      setResources([]);
      setCatalog([]);
      setSaving(false);
      setFormOpen(false);
      setCatalogRecordId("");
      setTitle("");
      setDescription("");
      setResourceUrl("");
      setAllowedRoles("student");
      setLicenceName("");
      setLicenceExpiresAt("");
      setMessage("Institution changed. Digital resource data was cleared before reloading.");
      void load();
    };
    const expireSession = () => {
      loadSequence.current += 1;
      mutationSequence.current += 1;
      setResources([]);
      setCatalog([]);
      setSaving(false);
      setFormOpen(false);
      setState("unauthorized");
      setMessage("Your session expired. Sign in again to access digital library resources.");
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
    if (!catalogRecordId || !catalog.some(item => item._id === catalogRecordId)) {
      setMessage("Choose an active digital catalogue record from this institution.");
      return;
    }
    const roles = accessLevel === "roles"
      ? [...new Set(allowedRoles.split(/[\\n,]/).map(value => value.trim()).filter(Boolean))]
      : [];
    if (accessLevel === "roles" && (roles.length === 0 || roles.length > 30)) {
      setMessage("Enter between 1 and 30 unique role codes for role-restricted access.");
      return;
    }
    let expiry: string | undefined;
    if (licenceExpiresAt) {
      const parsed = new Date(licenceExpiresAt);
      if (!Number.isFinite(parsed.getTime()) || parsed.getTime() <= Date.now()) {
        setMessage("Choose a future licence expiry date and time.");
        return;
      }
      expiry = parsed.toISOString();
    }
    const payload = {
      catalogRecordId, title: title.trim(), description: description.trim(), resourceUrl: resourceUrl.trim(),
      accessLevel, allowedRoles: roles, licenceName: licenceName.trim(),
      ...(expiry ? { licenceExpiresAt: expiry } : {})
    };
    const mutation = ++mutationSequence.current;
    setSaving(true);
    setMessage("");
    try {
      const created: unknown = await request("/library/digital-resources", {
        method: "POST", body: JSON.stringify(payload)
      });
      if (mutation !== mutationSequence.current) return;
      if (!isObject(created) || typeof created._id !== "string" ||
          created.catalogRecordId !== catalogRecordId || created.status !== "active") {
        throw new Error("The created resource failed identity and active-state validation.");
      }
      // The POST response is the authoritative confirmation of registration. Reset the form
      // before refreshing the role-filtered availability view so a transient GET failure cannot
      // make a committed create look unsuccessful or invite a duplicate submission.
      setFormOpen(false);
      setCatalogRecordId("");
      setTitle("");
      setDescription("");
      setResourceUrl("");
      setAllowedRoles("student");
      setLicenceName("");
      setLicenceExpiresAt("");
      const confirmed = await load();
      if (mutation !== mutationSequence.current) return;
      setMessage(confirmed
        ? "Digital resource registration was confirmed by the server. The refreshed list reflects the active institution's access policy."
        : "Digital resource registration was confirmed by the server, but the available-resource list could not be refreshed. Retry the list load before continuing; do not submit the registration again.");
    } catch (error) {
      if (mutation !== mutationSequence.current) return;
      setMessage(error instanceof Error && error.message === "AUTH"
        ? "You are not authorized to register digital resources."
        : error instanceof Error ? error.message : "The digital resource could not be saved.");
    } finally {
      if (mutation === mutationSequence.current) setSaving(false);
    }
  }

  return <section className="library-digital-workspace">
    <PageHeader eyebrow="UNIVERSITY SERVICES · DIGITAL LIBRARY" title="Licensed digital resources"
      description="Register licensed resources against active digital catalogue records and browse resources allowed by your institution's role and licence policy."
      actions={<button type="button" className="btn primary" onClick={() => setFormOpen(value => !value)} disabled={state === "unauthorized"}>{formOpen ? "Close form" : "Register resource"}</button>}
      status={<StatusBadge variant={state === "ready" ? "success" : state === "unauthorized" ? "danger" : "neutral"}>{state === "ready" ? "Connected" : state === "unauthorized" ? "Access restricted" : state === "loading" ? "Loading" : "Unavailable"}</StatusBadge>} />
    <div className="ulms-dashboard-grid ulms-dashboard-grid-3">
      <MetricCard label="Available resources" value={resources.length} context="Filtered by tenant role and licence" />
      <MetricCard label="Digital catalogue records" value={catalog.length} context="Active parent records" />
      <MetricCard label="Tenant scope" value="Active institution" context="Server-enforced tenant context" />
    </div>
    {message && <FeedbackPanel kind={message.toLowerCase().includes("authorized") || message.toLowerCase().includes("role cannot") || message.toLowerCase().includes("permission") ? "denied" : "info"} title="Digital library" message={message} />}
    {state === "loading" && <FeedbackPanel kind="loading" title="Loading digital resources" message="Checking active tenant access and licence eligibility. No sample resources are displayed." />}
    {state === "unavailable" && <FeedbackPanel kind="error" title="Digital library unavailable" message={message || "The digital resource service could not be loaded."} action={<button type="button" className="btn secondary" onClick={() => void load()}>Retry</button>} />}
    {state === "unauthorized" && <FeedbackPanel kind="denied" title="Access restricted" message={message || "Your current role cannot access digital resources."} />}
    {formOpen && <SectionCard title="Register a licensed resource" description="The resource must reference an active digital catalogue record. Provider URL allowlists and verified provider entitlements remain an operational acceptance requirement.">
      <form className="ulms-form-grid" onSubmit={create}>
        <FormField id="digital-catalog-record" label="Digital catalogue record" required>
          <select required value={catalogRecordId} onChange={event => setCatalogRecordId(event.target.value)}>
            <option value="">Choose a digital catalogue record</option>
            {catalog.map(item => <option key={item._id} value={item._id}>{item.accessionNumber} · {item.title}</option>)}
          </select>
        </FormField>
        <FormField id="digital-resource-title" label="Resource title" required><input required minLength={2} maxLength={200} value={title} onChange={event => setTitle(event.target.value)} /></FormField>
        <FormField id="digital-resource-description" label="Description" required><textarea maxLength={3000} value={description} onChange={event => setDescription(event.target.value)} /></FormField>
        <FormField id="digital-resource-url" label="HTTPS provider URL" required><input required type="url" maxLength={2048} value={resourceUrl} onChange={event => setResourceUrl(event.target.value)} placeholder="https://provider.example/resource" /></FormField>
        <FormField id="digital-resource-access" label="Access policy" required>
          <select value={accessLevel} onChange={event => { if (["open", "institutional", "roles"].includes(event.target.value)) setAccessLevel(event.target.value as typeof accessLevel); }}>
            <option value="open">Open</option><option value="institutional">Institutional</option><option value="roles">Selected roles</option>
          </select>
        </FormField>
        {accessLevel === "roles" && <FormField id="digital-resource-roles" label="Allowed roles" hint="Separate role codes with commas or new lines."><input value={allowedRoles} onChange={event => setAllowedRoles(event.target.value)} maxLength={2000} /></FormField>}
        <FormField id="digital-resource-licence" label="Licence name" required><input required minLength={2} maxLength={160} value={licenceName} onChange={event => setLicenceName(event.target.value)} /></FormField>
        <FormField id="digital-resource-expiry" label="Licence expiry" hint="Optional. Uses your local time zone; the saved value is converted to UTC."><input type="datetime-local" value={licenceExpiresAt} onChange={event => setLicenceExpiresAt(event.target.value)} /></FormField>
        <div className="ulms-form-actions"><button type="submit" className="btn primary" disabled={saving || catalog.length === 0}>{saving ? "Saving…" : "Save licensed resource"}</button></div>
      </form>
    </SectionCard>}
    <SectionCard title="Available digital resources" description="Only active resources allowed by the authenticated tenant role and current licence window are displayed." actions={<span>{resources.length} available</span>}>
      {state === "ready" && <DataTable caption="Available digital library resources" rowKey={row => row._id} rows={resources} emptyMessage="No digital resources are currently available to this role." columns={[
        { key: "title", header: "Resource", render: row => <strong>{row.title}</strong> },
        { key: "description", header: "Description", render: row => row.description || "—" },
        { key: "licence", header: "Licence", render: row => <span>{row.licenceName}{row.licenceExpiresAt ? <small> · Expires {new Date(row.licenceExpiresAt).toLocaleDateString()}</small> : null}</span> },
        { key: "provider", header: "Provider", render: row => <a href={row.resourceUrl} target="_blank" rel="noopener noreferrer">Open provider resource</a> }
      ]} />}
    </SectionCard>
  </section>;
}
