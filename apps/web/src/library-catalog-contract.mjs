export const LIBRARY_MATERIAL_TYPES = Object.freeze(["book", "journal", "thesis", "media", "digital"]);

const isObject = value => value !== null && typeof value === "object" && !Array.isArray(value);
const nonEmpty = value => typeof value === "string" && value.trim().length > 0;

export function buildLibraryCatalogPayload(input) {
  if (!isObject(input)) throw new Error("INPUT_INVALID");
  const accessionNumber = typeof input.accessionNumber === "string" ? input.accessionNumber.trim() : "";
  const title = typeof input.title === "string" ? input.title.trim() : "";
  const creators = Array.isArray(input.creators) ? input.creators.map(value => String(value).trim()).filter(Boolean) : [];
  const subjects = Array.isArray(input.subjects) ? input.subjects.map(value => String(value).trim()).filter(Boolean) : [];
  if (!/^[A-Za-z0-9][A-Za-z0-9._/-]{1,63}$/.test(accessionNumber)) throw new Error("ACCESSION_INVALID");
  if (title.length < 1 || title.length > 240) throw new Error("TITLE_INVALID");
  if (creators.length > 20 || creators.some(value => value.length > 160)) throw new Error("CREATORS_INVALID");
  if (!LIBRARY_MATERIAL_TYPES.includes(input.materialType)) throw new Error("MATERIAL_TYPE_INVALID");
  if (input.isbn && !/^[0-9Xx-]{10,17}$/.test(input.isbn.trim())) throw new Error("ISBN_INVALID");
  if (subjects.length > 30 || subjects.some(value => value.length > 80)) throw new Error("SUBJECTS_INVALID");
  const publicationYear = input.publicationYear === "" || input.publicationYear === undefined ? undefined : Number(input.publicationYear);
  if (publicationYear !== undefined && (!Number.isInteger(publicationYear) || publicationYear < 1400 || publicationYear > new Date().getUTCFullYear() + 1)) throw new Error("YEAR_INVALID");
  return {
    accessionNumber, title, creators, materialType: input.materialType,
    ...(input.isbn?.trim() ? { isbn: input.isbn.trim() } : {}),
    ...(subjects.length ? { subjects } : {}),
    ...(publicationYear !== undefined ? { publicationYear } : {})
  };
}

export function isLibraryCatalogRecord(value) {
  return isObject(value) &&
    typeof value._id === "string" && typeof value.tenantId === "string" &&
    typeof value.accessionNumber === "string" && typeof value.title === "string" &&
    Array.isArray(value.creators) && value.creators.every(nonEmpty) &&
    LIBRARY_MATERIAL_TYPES.includes(value.materialType) &&
    Array.isArray(value.subjects) && value.subjects.every(nonEmpty) &&
    ["active", "withdrawn"].includes(value.status) &&
    typeof value.createdAt === "string" && typeof value.updatedAt === "string";
}

export function isLibraryCatalogList(value) {
  return isObject(value) && Array.isArray(value.items) &&
    value.items.every(isLibraryCatalogRecord) &&
    Number.isInteger(value.limit) && value.limit >= 1 && value.limit <= 100;
}

/**
 * Keep a server-confirmed create visible if the follow-up catalogue refresh fails.
 * The API response is the source of truth; this helper never manufactures a record.
 */
export function mergeConfirmedLibraryCatalogRecord(items, created) {
  if (!Array.isArray(items) || !isLibraryCatalogRecord(created)) {
    throw new Error("LIBRARY_RECORD_INVALID");
  }
  return [created, ...items.filter(item => item._id !== created._id)].slice(0, 100);
}
