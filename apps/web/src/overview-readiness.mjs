/**
 * @param {{ authenticated: boolean, activeTenant: string | null, oidcConfigured: boolean }} state
 */
export function getOverviewReadiness({ authenticated, activeTenant, oidcConfigured }) {
  return [
    {
      label: "Identity provider",
      value: oidcConfigured ? "Configuration present" : "Not configured",
    },
    {
      label: "Tenant context",
      value: authenticated
        ? (typeof activeTenant === "string" && activeTenant.length > 0
          ? "Verified tenant selected"
          : "Select an institution")
        : "Sign-in required",
    },
    {
      label: "Academic APIs",
      value: "Load and validate on workspace access",
    },
  ];
}
