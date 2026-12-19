export interface CurriculumCourseOption { _id: string; credits: number; status: string }
export interface CurriculumRequirementInput { courseId: string; requirementType: "required" | "elective"; groupCode?: string }
export interface CurriculumDraftInput { title: string; description?: string; effectiveFrom: string; effectiveTo?: string | null; requirements: CurriculumRequirementInput[] }
export interface CurriculumDraftPayload { title: string; description: string; effectiveFrom: string; effectiveTo: string | null; requirements: Array<{ courseId: string; requirementType: "required" | "elective"; credits: number; groupCode?: string }> }
export function buildCurriculumDraftPayload(input: CurriculumDraftInput, activeCourses: CurriculumCourseOption[]): CurriculumDraftPayload;
