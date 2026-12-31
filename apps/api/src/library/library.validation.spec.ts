import { BadRequestException } from "@nestjs/common";
import { validateCreateLibraryCatalogRecord } from "./library.validation";

const valid = () => ({
  accessionNumber: "LIB-0001",
  title: "Distributed Systems",
  creators: ["A. Author"],
  materialType: "book",
  isbn: "9780306406157",
  subjects: ["Computing"],
  publicationYear: 2020,
});

describe("library catalog command validation", () => {
  it("normalizes a valid ISBN and bounded catalogue fields", () => {
    expect(validateCreateLibraryCatalogRecord(valid())).toEqual({
      accessionNumber: "LIB-0001", title: "Distributed Systems", creators: ["A. Author"],
      materialType: "book", isbn: "9780306406157", subjects: ["Computing"], publicationYear: 2020,
    });
  });

  it("rejects unknown fields and malformed identifiers", () => {
    expect(() => validateCreateLibraryCatalogRecord({ ...valid(), tenantId: "attacker-tenant" })).toThrow(BadRequestException);
    expect(() => validateCreateLibraryCatalogRecord({ ...valid(), accessionNumber: "x" })).toThrow(BadRequestException);
  });

  it("rejects invalid ISBN checksums and duplicate creators", () => {
    expect(() => validateCreateLibraryCatalogRecord({ ...valid(), isbn: "9780306406158" })).toThrow(BadRequestException);
    expect(() => validateCreateLibraryCatalogRecord({ ...valid(), creators: ["A. Author", "a. author"] })).toThrow(BadRequestException);
  });

  it("rejects sparse arrays and accessor-backed command properties", () => {
    const sparse = ["A. Author"];
    delete sparse[0];
    expect(() => validateCreateLibraryCatalogRecord({ ...valid(), creators: sparse })).toThrow(BadRequestException);
    const accessor = Object.defineProperty(valid(), "title", { enumerable: true, get: () => "unexpected" });
    expect(() => validateCreateLibraryCatalogRecord(accessor)).toThrow(BadRequestException);
  });

  it("rejects proxy-backed command objects", () => {
    const proxy = new Proxy(valid(), {});
    expect(() => validateCreateLibraryCatalogRecord(proxy)).toThrow(BadRequestException);
  });
});
