export type OverviewReadinessInput = {
  authenticated: boolean;
  activeTenant: string | null;
  oidcConfigured: boolean;
};

export type OverviewReadinessItem = {
  label: string;
  value: string;
};

export function getOverviewReadiness(
  state: OverviewReadinessInput,
): OverviewReadinessItem[];
