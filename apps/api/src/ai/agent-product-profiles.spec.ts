import { AGENT_PRODUCT_PROFILE_IDS, getAgentProductProfile, isAgentProductProfileId } from "./agent-product-profiles";

describe("ULMS AI specialist product profile contract", () => {
  const requiredBoundaries: Record<(typeof AGENT_PRODUCT_PROFILE_IDS)[number], string> = {
    lecturer: "Never publish or modify",
    curriculum: "Never create, revise, approve or publish",
    assessment: "Never reveal confidential live examination content",
    admissions: "Never decide admission",
    matching: "Do not infer protected traits",
    essay: "Never fabricate sources",
    career: "Do not promise employment",
    support: "Do not diagnose",
    research: "Never invent papers",
    institutional: "Do not fabricate institutional metrics",
  };

  it("registers exactly the ten approved ULMS AI product identifiers", () => {
    expect(AGENT_PRODUCT_PROFILE_IDS).toEqual([
      "lecturer", "curriculum", "assessment", "admissions", "matching",
      "essay", "career", "support", "research", "institutional",
    ]);
  });

  it.each(AGENT_PRODUCT_PROFILE_IDS)("resolves the %s profile with a server-owned prompt and product boundary", id => {
    expect(isAgentProductProfileId(id)).toBe(true);
    const profile = getAgentProductProfile(id);
    expect(profile).toBeDefined();
    expect(profile?.id).toBe(id);
    expect(profile?.title.trim().length).toBeGreaterThan(5);
    expect(profile?.systemPrompt.trim().length).toBeGreaterThan(200);
    expect(profile?.systemPrompt).toContain(requiredBoundaries[id]);
  });

  it("rejects unknown, malformed and untrusted profile identifiers", () => {
    for (const value of ["root-admin", "AI Lecturer", "", null, undefined, {}, 10]) {
      expect(isAgentProductProfileId(value)).toBe(false);
      expect(getAgentProductProfile(value)).toBeUndefined();
    }
  });
});
