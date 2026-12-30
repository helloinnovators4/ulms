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
    "ACA-002": "organizations",
    "ACA-003": "academicStructure",
    "ACA-004": "courses",
    "ACA-005": "courses",
    "ACA-006": "admissions",
    "ACA-007": "academicAdmin",
    "ACA-008": "timetable",
    "LRN-001": "learning",
    "LRN-002": "learningContent",
    "LRN-003": "learningContent",
    "LRN-004": "assessment",
    "LRN-005": "assessment",
    "LRN-006": "gradebook",
    "LRN-007": "timetableAttendance",
    "LRN-008": "learning",
    "REC-001": "gradebook",
    "REC-002": "gradebook",
    "REC-003": "records",
    "REC-004": "records",
    "REC-005": "records",
    "PPL-001": "students",
    "PPL-002": "staff",
    "PPL-003": "staff",
    "PPL-004": "staff",
    "PPL-005": "recordsManagement",
    "COM-003": "notifications",
    "MAC-001": "tenantLifecycle",
    "MAC-002": "macEnvironment",
    "MAC-003": "policies",
    "MAC-004": "integrations",
    "MAC-005": "mac",
    "MAD-001": "mad",
    "MAD-002": "mad",
    "MAD-003": "mad",
    "MAD-004": "mad",
    "MAD-005": "mad",
    "INT-005": "hosting",
    "OPS-002": "mad",
    "OPS-003": "mad",
    "OPS-004": "hosting",
    "OPS-005": "hosting",
    "OPS-006": "platformOperations",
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
