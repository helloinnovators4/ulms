import { cloneElement, useId, useRef, useState, type KeyboardEvent, type ReactElement, type ReactNode } from 'react';

export type StatusVariant = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export function StatusBadge({ children, variant = 'neutral' }: { children: ReactNode; variant?: StatusVariant }) {
  return <span className={`ulms-status-badge ulms-status-${variant}`}>{children}</span>;
}

export function PageHeader({ eyebrow, title, description, actions, status }: {
  eyebrow?: string; title: string; description?: string; actions?: ReactNode; status?: ReactNode;
}) {
  return (
    <header className="ulms-page-header">
      <div className="ulms-page-heading">
        {eyebrow && <p className="ulms-page-eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <p className="ulms-page-description">{description}</p>}
      </div>
      {(status || actions) && <div className="ulms-page-actions">{status}{actions}</div>}
    </header>
  );
}

export function SectionCard({ title, description, actions, children, className = '' }: {
  title?: string; description?: string; actions?: ReactNode; children: ReactNode; className?: string;
}) {
  const headingId = useId();
  return (
    <section className={`ulms-section-card ${className}`.trim()} aria-labelledby={title ? headingId : undefined}>
      {(title || description || actions) && (
        <header className="ulms-section-card-header">
          <div>
            {title && <h2 id={headingId}>{title}</h2>}
            {description && <p>{description}</p>}
          </div>
          {actions && <div className="ulms-section-card-actions">{actions}</div>}
        </header>
      )}
      <div className="ulms-section-card-content">{children}</div>
    </section>
  );
}

export function MetricCard({ label, value, context, status }: {
  label: string; value: ReactNode; context?: ReactNode; status?: ReactNode;
}) {
  return (
    <article className="ulms-metric-card">
      <div className="ulms-metric-top"><span>{label}</span>{status}</div>
      <strong>{value}</strong>
      {context && <p>{context}</p>}
    </article>
  );
}

export function FeedbackPanel({ kind, title, message, action }: {
  kind: 'loading' | 'empty' | 'error' | 'denied'; title: string; message: string; action?: ReactNode;
}) {
  const role = kind === 'error' || kind === 'denied' ? 'alert' : 'status';
  return (
    <div className={`ulms-feedback ulms-feedback-${kind}`} role={role} aria-live={role === 'alert' ? 'assertive' : 'polite'}>
      <strong>{title}</strong>
      <p>{message}</p>
      {action && <div className="ulms-feedback-action">{action}</div>}
    </div>
  );
}

export type DataTableColumn<T> = {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  align?: 'left' | 'right' | 'center';
};

export function DataTable<T>({ caption, columns, rows, rowKey, emptyMessage = 'No records are available.' }: {
  caption: string; columns: DataTableColumn<T>[]; rows: T[]; rowKey: (row: T) => string; emptyMessage?: string;
}) {
  return (
    <div className="ulms-table-wrap">
      <table className="ulms-data-table">
        <caption>{caption}</caption>
        <thead><tr>{columns.map(column => <th key={column.key} scope="col" style={{ textAlign: column.align ?? 'left' }}>{column.header}</th>)}</tr></thead>
        <tbody>
          {rows.length === 0
            ? <tr><td colSpan={Math.max(columns.length, 1)} className="ulms-table-empty">{emptyMessage}</td></tr>
            : rows.map(row => <tr key={rowKey(row)}>{columns.map(column =>
                <td key={column.key} style={{ textAlign: column.align ?? 'left' }}>{column.render(row)}</td>)}</tr>)}
        </tbody>
      </table>
    </div>
  );
}

export function FormField({ id, label, hint, error, required, children }: {
  id: string; label: string; hint?: string; error?: string; required?: boolean;
  children: ReactElement<{ id?: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }>;
}) {
  const hintId = useId();
  const errorId = useId();
  const describedBy = [children.props['aria-describedby'], hint ? hintId : undefined, error ? errorId : undefined]
    .filter(Boolean).join(' ');
  const control = cloneElement(children, {
    id,
    'aria-describedby': describedBy || undefined,
    'aria-invalid': error ? true : undefined,
  });
  return (
    <div className="ulms-form-field">
      <label htmlFor={id}>{label}{required && <span aria-hidden="true"> *</span>}</label>
      {control}
      {hint && <p id={hintId} className="ulms-field-hint">{hint}</p>}
      {error && <p id={errorId} className="ulms-field-error" role="alert">{error}</p>}
    </div>
  );
}


export type WorkspaceTab = { id: string; label: string; content: ReactNode; disabled?: boolean };

export function WorkspaceTabs({ tabs, label = 'Workspace sections', defaultTabId }: {
  tabs: WorkspaceTab[]; label?: string; defaultTabId?: string;
}) {
  const baseId = useId();
  const [selectedId, setSelectedId] = useState(defaultTabId ?? tabs.find(tab => !tab.disabled)?.id ?? '');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const availableTabs = tabs.filter(tab => !tab.disabled);
  const activeId = availableTabs.some(tab => tab.id === selectedId) ? selectedId : availableTabs[0]?.id ?? '';
  const activeIndex = availableTabs.findIndex(tab => tab.id === activeId);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key) || availableTabs.length === 0) return;
    event.preventDefault();
    const nextIndex = event.key === 'Home' ? 0
      : event.key === 'End' ? availableTabs.length - 1
      : (activeIndex + (event.key === 'ArrowRight' ? 1 : -1) + availableTabs.length) % availableTabs.length;
    const next = availableTabs[nextIndex];
    setSelectedId(next.id);
    tabRefs.current[tabs.findIndex(tab => tab.id === next.id)]?.focus();
  };

  if (tabs.length === 0) return null;
  const activeTab = tabs.find(tab => tab.id === activeId);
  return (
    <div className="ulms-workspace-tabs">
      <div className="ulms-tab-list" role="tablist" aria-label={label}>
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            ref={node => { tabRefs.current[index] = node; }}
            id={`${baseId}-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={tab.id === activeId}
            aria-controls={`${baseId}-panel-${tab.id}`}
            tabIndex={tab.id === activeId ? 0 : -1}
            disabled={tab.disabled}
            onClick={() => setSelectedId(tab.id)}
            onKeyDown={onKeyDown}
          >{tab.label}</button>
        ))}
      </div>
      {availableTabs.map(tab => (
        <section
          key={tab.id}
          className="ulms-tab-panel"
          id={`${baseId}-panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${tab.id}`}
          tabIndex={0}
          hidden={tab.id !== activeId}
        >{tab.content}</section>
      ))}
    </div>
  );
}

export function DashboardGrid({ children, columns = 3, className = '' }: {
  children: ReactNode; columns?: 1 | 2 | 3 | 4; className?: string;
}) {
  return <div className={`ulms-dashboard-grid ulms-dashboard-grid-${columns} ${className}`.trim()}>{children}</div>;
}

export function SplitWorkspace({ primary, secondary, className = '' }: {
  primary: ReactNode; secondary: ReactNode; className?: string;
}) {
  return (
    <div className={`ulms-split-workspace ${className}`.trim()}>
      <div className="ulms-split-primary">{primary}</div>
      <aside className="ulms-split-secondary">{secondary}</aside>
    </div>
  );
}

export function ProgressCard({ label, value, max = 100, description }: {
  label: string; value: number; max?: number; description?: string;
}) {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
  const safeValue = Number.isFinite(value) ? Math.min(Math.max(value, 0), safeMax) : 0;
  const percentage = Math.round((safeValue / safeMax) * 100);
  return (
    <section className="ulms-progress-card">
      <div className="ulms-progress-heading"><strong>{label}</strong><span>{percentage}%</span></div>
      <progress max={safeMax} value={safeValue} aria-label={label}>{percentage}%</progress>
      {description && <p>{description}</p>}
    </section>
  );
}
