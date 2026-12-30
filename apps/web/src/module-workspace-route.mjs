const WORKSTREAM_ROUTES = Object.freeze({
  "Platform and tenant foundations": "tenant",
  "Identity and access management": "identityAccess",
  "Academic administration": "academicAdmin",
  "Learning operations": "learning",
  "Grades and academic records": "records",
  "Student, staff and faculty": "students",
  "Finance and payments": "finance",
  "Library services": "library",
  "Communication and notices": "communications",
  "Master Admin Console": "mac",
  "Master Admin Dashboard": "mad",
  "Integration and orchestration": "integrations",
  "Developer ecosystem": "developer",
  "Offline and device capabilities": "devices",
  "Operations and reliability": "platformOperations",
  "Reporting, search and data insights": "reporting"
});

const MODULE_PREFIX_ROUTES = Object.freeze({
  PLT: "tenant",
  IAM: "identityAccess",
  ACA: "academicStructure",
  LRN: "learningContent",
  REC: "records",
  PPL: "staff",
  FIN: "finance",
  LIB: "library",
  COM: "communications",
  MAC: "mac",
  MAD: "mad",
  INT: "integrations",
  DEV: "developer",
  OFF: "devices",
  OPS: "platformOperations",
  ANA: "reporting"
});

export function getModuleWorkspaceRoute(workstream, moduleId) {
  const dedicated = {
    "ACA-001": "academicAdmin",
    "ACA-004": "courses",
    "ACA-005": "courses",
    "ACA-006": "admissions",
    "ACA-008": "timetable",
    "LRN-004": "assessment",
    "LRN-005": "assessment",
    "LRN-006": "gradebook",
    "LRN-007": "timetableAttendance",
    "REC-001": "gradebook",
    "REC-002": "gradebook",
    "REC-003": "records",
    "PPL-001": "students",
    "PPL-002": "staff",
    "PPL-003": "staff",
    "PPL-004": "staff",
    "COM-003": "notifications",
    "MAC-001": "tenantLifecycle",
    "MAC-002": "tenant",
    "MAC-003": "policies",
    "MAC-004": "integrations",
    "MAC-005": "mac",
    "INT-005": "hosting",
    "OPS-004": "hosting",
    "OPS-005": "hosting",
    "OPS-006": "hosting",
    "ANA-003": "recordsManagement",
    "ANA-004": "search"
  };
  if (typeof moduleId === "string" && Object.hasOwn(dedicated, moduleId)) return dedicated[moduleId];
  const prefix = typeof moduleId === "string" ? moduleId.split("-")[0] : "";
  if (Object.hasOwn(MODULE_PREFIX_ROUTES, prefix)) return MODULE_PREFIX_ROUTES[prefix];
  return typeof workstream === "string" && Object.hasOwn(WORKSTREAM_ROUTES, workstream)
    ? WORKSTREAM_ROUTES[workstream]
    : undefined;
}

export function getSupportedModuleWorkstreams() {
  return Object.keys(WORKSTREAM_ROUTES);
}
