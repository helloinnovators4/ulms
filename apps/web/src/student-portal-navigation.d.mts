export type StudentDestination = {
  view: string;
  label: string;
  detail: string;
  readiness: "partial" | "planned";
};

export const STUDENT_DESTINATIONS: readonly StudentDestination[];
export function getStudentDestinationNavigation(destination: StudentDestination):
  | { type: "anchor"; target: string }
  | { type: "workspace"; target: string };
