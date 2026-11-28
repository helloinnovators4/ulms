import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

function App() {
  return (
    <main className="shell">
      <section className="panel" aria-labelledby="title">
        <p className="eyebrow">University Learning Management System</p>
        <h1 id="title">ULMS workspace</h1>
        <p className="copy">The application foundation is in place. Academic workflows, tenant isolation, and access controls will be added as tested vertical slices.</p>
        <div className="status" role="status"><span aria-hidden="true" /> Foundation interface</div>
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>,
);
