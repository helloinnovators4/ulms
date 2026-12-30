import { isCourseOfferingList } from "./course-offering-contract.mjs";

export function parseActiveLearningOfferings(value) {
  if (!isCourseOfferingList(value)) return { valid: false, items: [] };
  const tenantIds = new Set(value.items.map(item => item.tenantId));
  if (tenantIds.size > 1) return { valid: false, items: [] };
  return { valid: true, items: value.items.filter(item => item.status === "active") };
}

export function learningOfferingLabel(offering) {
  const title = typeof offering.title === "string" && offering.title.trim()
    ? offering.title.trim()
    : typeof offering.code === "string" && offering.code.trim() ? offering.code.trim() : "Course offering";
  const term = typeof offering.academicTermId === "string" && offering.academicTermId.trim()
    ? " · " + offering.academicTermId : "";
  return title + term + " · " + offering._id;
}
