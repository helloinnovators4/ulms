export type PolicyEffect = 'ALLOW' | 'DENY';
export type PolicyScalar = string | number | boolean | null;

export interface AuthorizationSubject {
  actorId: string;
  membershipId: string;
  roleIds: string[];
}
export interface AuthorizationResource {
  tenantId: string;
  type: string;
  id: string;
  attributes: Readonly<Record<string, PolicyScalar | PolicyScalar[]>>;
}
export interface AuthorizationContext {
  tenantId: string;
  requestId?: string;
}
export interface AttributeCondition {
  equals?: PolicyScalar;
  oneOf?: PolicyScalar[];
  exists?: boolean;
}
export interface AuthorizationPolicyRule {
  id: string;
  effect: PolicyEffect;
  action: string;
  resourceType: string;
  roleIds?: string[];
  conditions?: Readonly<Record<string, AttributeCondition>>;
}
export interface AuthorizationDecisionInput {
  subject: AuthorizationSubject;
  resource: AuthorizationResource;
  context: AuthorizationContext;
  action: string;
}
export interface AuthorizationPolicyProvider {
  getPolicies(input: AuthorizationDecisionInput): Promise<readonly AuthorizationPolicyRule[]>;
}
