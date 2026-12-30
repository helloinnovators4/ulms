const workspace = (id, title, description, items) => Object.freeze({
  id, title, description,
  groups: Object.freeze(items.map(group => Object.freeze({
    id: group.id, title: group.title, description: group.description,
    items: Object.freeze(group.items.map(item => Object.freeze(item)))
  })))
});

export const ROLE_WORKSPACES = Object.freeze({
  academicAdmin: workspace("academicAdmin", "Academic administration", "Academic governance and delivery across the institution.", [
    { id: "governance", title: "Academic governance", description: "Institutional academic structures and calendars.", items: [
      { id: "calendar", label: "Academic calendars", description: "Academic years, terms and publication.", status: "connected" },
      { id: "calendarPolicies", label: "Calendar policies", description: "Versioned academic-year, term and holiday rules.", status: "connected" },
      { id: "organizations", label: "Academic organizations", description: "Campuses, faculties, schools and departments.", status: "connected" },
      { id: "institutionalResources", label: "Institutional resource registry", description: "Tenant-scoped references to existing student, enrollment, staff and academic resources.", status: "connected" },
      { id: "academicStructure", label: "Academic structure & curriculum", description: "Programme and versioned curriculum workflows through the academic API.", status: "connected" }
    ]},
    { id: "delivery", title: "Academic delivery", description: "Admissions, enrolment, teaching and records.", items: [
      { id: "admissions", label: "Admissions", description: "Applicant intake, application review and reasoned decisions through the admissions API.", status: "connected" },
      { id: "courses", label: "Courses & curriculum", description: "Tenant-scoped course and course-offering lifecycle through the academic API.", status: "connected" },
      { id: "enrolment", label: "Enrolment", description: "Staff-managed enrolment and student self-registration through academic enrolment APIs.", status: "connected" },
      { id: "gradebook", label: "Gradebook", description: "Assessment definitions and controlled opening.", status: "connected" },
      { id: "records", label: "Grades & transcripts", description: "Academic records and transcript services.", status: "workspace" },
      { id: "timetableAttendance", label: "Timetabling & attendance", description: "Class schedules, rooms and attendance.", status: "workspace" }
    ]}
  ]),
  universityManagement: workspace("universityManagement", "University management", "Institution-wide leadership and oversight of university operations.", [
    { id: "institution", title: "Institutional performance", description: "Oversight of academic delivery and institutional outcomes.", items: [
      { id: "reporting", label: "Analytics & reporting", description: "Institutional performance and academic reports.", status: "workspace" },
      { id: "quality", label: "Quality & accreditation", description: "Quality assurance and accreditation evidence.", status: "workspace" },
      { id: "research", label: "Research administration", description: "Research projects, grants and ethics review.", status: "workspace" }
    ]},
    { id: "resources", title: "People & resources", description: "Institutional people, services and resource management.", items: [
      { id: "students", label: "Student records", description: "Student lifecycle and support.", status: "workspace" },
      { id: "staff", label: "Staff & faculty", description: "Appointments, roles and workload.", status: "workspace" },
      { id: "finance", label: "Finance", description: "Fees, accounts and financial administration.", status: "workspace" },
      { id: "facilities", label: "Facilities & assets", description: "Rooms, assets and maintenance.", status: "workspace" },
      { id: "communications", label: "Communications", description: "Institution-wide announcements and messaging.", status: "workspace" }
    ]}
  ]),
  platformOperations: workspace("platformOperations", "Platform operations", "Privileged platform control, ecosystem governance and operational visibility.", [
    { id: "governance", title: "Master platform governance", description: "The Master Admin Console controls the platform; the Master Admin Dashboard provides operational visibility.", items: [
      { id: "mac", label: "MAC · Demo data", description: "Governed non-production demo-data controls.", status: "console" },
      { id: "macEnvironment", label: "MAC · Environment", description: "Environment inventory and deployment synchronization.", status: "console" },
      { id: "policies", label: "Authorization policies", description: "Privileged policy review and change controls.", status: "console" },
      { id: "audit", label: "Platform audit", description: "Read-only integrity-verified audit events and bounded export through the platform audit API.", status: "connected" },
      { id: "mad", label: "MAD · Operations", description: "Platform health and operational overview.", status: "console" }
    ]},
    { id: "ecosystem", title: "Platform ecosystem", description: "Tenant lifecycle, integrations and platform services.", items: [
      { id: "identityAccess", label: "Identity & access", description: "Identity providers, roles and privileged access.", status: "workspace" },
      { id: "tenantLifecycle", label: "Tenant lifecycle", description: "Tenant provisioning and lifecycle governance.", status: "workspace" },
      { id: "tenant", label: "Institution settings", description: "Tenant configuration and membership.", status: "workspace" },
      { id: "integrations", label: "Integrations", description: "Provider connections and webhooks.", status: "workspace" },
      { id: "hosting", label: "Cloud & hosting", description: "Infrastructure and hosting orchestration.", status: "workspace" },
      { id: "aiGateway", label: "AI gateway", description: "Governed AI provider access.", status: "workspace" },
      { id: "agents", label: "Agents & automation", description: "Governed agent workflows.", status: "workspace" },
      { id: "marketplace", label: "Marketplace", description: "Extensions and ecosystem catalogue.", status: "workspace" },
      { id: "partners", label: "Partners", description: "Partner onboarding and integration governance.", status: "workspace" },
      { id: "billing", label: "Platform billing", description: "Platform entitlements and billing.", status: "workspace" }
    ]}
  ])
});

export function getRoleWorkspaceRoutes(view) {
  const role = ROLE_WORKSPACES[view];
  return role ? role.groups.flatMap(group => group.items.map(item => item.id)) : [];
}

export function filterRoleWorkspaceGroups(groups = [], query = "", status = "all") {
  const normalized = typeof query === "string" ? query.trim().toLocaleLowerCase() : "";
  const allowedStatus = ["connected", "partial", "console", "workspace"].includes(status) ? status : "all";
  return groups.map(group => {
    const groupMatches = normalized && [group.title, group.description, group.id].some(value => value.toLocaleLowerCase().includes(normalized));
    const items = group.items.filter(item => {
      if (allowedStatus !== "all" && item.status !== allowedStatus) return false;
      if (!normalized || groupMatches) return true;
      return [item.id, item.label, item.description, item.status].some(value => value.toLocaleLowerCase().includes(normalized));
    });
    return { ...group, items };
  }).filter(group => group.items.length > 0);
}
