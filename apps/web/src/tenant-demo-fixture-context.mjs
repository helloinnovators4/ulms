export function isCurrentTenantFixtureRequest(activeRequest, controller) {
  return activeRequest === controller && controller !== null && !controller.signal.aborted;
}
