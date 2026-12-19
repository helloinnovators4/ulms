import StudentCourseRegistrationWorkspace from "./StudentCourseRegistrationWorkspace";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;

/** Student Portal adapter. Keep the established lifecycle workspace as the single UI owner. */
export default function StudentEnrollmentWorkspace({ request }: { request: ApiRequest }) {
  return <StudentCourseRegistrationWorkspace request={request} />;
}
