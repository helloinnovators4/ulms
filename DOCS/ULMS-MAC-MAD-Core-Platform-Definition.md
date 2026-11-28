# ULMS MAC and MAD — Core Platform Component Definition

**Status:** Authoritative product definition supplied by the ULMS owner  
**Scope:** Platform-level control plane and operational intelligence. This definition supersedes any earlier ambiguous or conflicting use of the acronyms in ULMS architecture materials.

## 1. Core components

### MAC — Master Admin Console

The privileged administrative interface for managing the entire ULMS platform, including:

- Tenant lifecycle and provisioning
- Platform configuration
- Security and access policies
- Module and extension governance
- Integrations
- Infrastructure and ecosystem governance

MAC is a platform-level control plane. It is not the university-level administration interface.

### MAD — Master Admin Dashboard

The centralized operational dashboard for monitoring:

- Platform health and availability
- Tenant activity and usage
- Service performance
- Resource utilization
- Financial and operational metrics
- Alerts and performance trends

MAD is the platform's operational visibility and intelligence surface. It is not a university-level analytics dashboard by default.

## 2. Platform boundary

ULMS Platform
- Global administration and operational intelligence
- MAC — Master Admin Console
- MAD — Master Admin Dashboard
- University Tenant Environments — institution-specific administration, teaching, learning, and services

University registrars and institution administrators do not automatically receive MAC or MAD access. Platform-level access must be explicitly granted through privileged access controls.

## 3. Relationship and shared services

MAC controls and configures the platform; MAD reports on its operational state.

Example: when an authorized operator provisions a university tenant through MAC, MAD should show onboarding progress, resource consumption, service health, and operational status, subject to the viewer's permissions and data scope.

Both interfaces use the same underlying platform services, authorization policies, audit infrastructure, and tenant-management domain. They must not create separate sources of truth or bypass domain APIs and policy enforcement.

## 4. Security and visibility requirements

- MAC actions require explicit privileged authorization, least privilege, and audit records. High-impact actions require confirmation and, where policy specifies, approval or time-bounded elevation.
- MAD applies tenant-aware visibility and must prevent unauthorized access to institution-specific information.
- Operational aggregation must not leak sensitive tenant data through small-group metrics, drill-downs, exports, logs, or alerts.
- Support access to tenant-specific details must be purpose-bound, scoped, time-limited, and audited.
- Institution-level administration does not imply platform-level administration.
- UI visibility is not an authorization control; all reads and writes are enforced server-side.

## 5. Architecture and module boundaries

- **MAC** is a privileged platform-administration experience over platform services and authorized domain APIs.
- **MAD** is an operational read/analytics experience over authorized metrics, health signals, and tenant-aware read models.
- Tenant lifecycle and provisioning remain owned by the tenant-management domain; MAC is its privileged operator interface.
- Authentication, authorization, privileged access, and audit are shared platform capabilities, not duplicated MAC/MAD implementations.
- Operational metrics and dashboards must preserve source, freshness, scope, and known limitations.
- MAC and MAD are core ULMS platform components, not institution-level tools and not interchangeable names for module composition, extension packaging, or developer delivery.

## 6. Acceptance criteria

1. Platform operators can perform only the MAC actions granted to their privileged identity.
2. Institution administrators cannot access platform-wide MAC controls without explicit platform delegation.
3. MAD views and drill-downs enforce the viewer's permitted tenant and metric scope.
4. Tenant provisioning through MAC produces observable onboarding and health status in MAD without exposing unauthorized tenant details.
5. MAC mutations and privileged support access are auditable; high-impact actions follow configured confirmation/approval policy.
6. MAD metrics expose freshness, source, and known limitations.
7. Both interfaces use shared authorization, audit, and tenant-management services; tests demonstrate that neither bypasses them.
