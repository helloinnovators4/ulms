import { useRegisterSW } from "virtual:pwa-register/react";

export default function PwaUpdatePrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker
  } = useRegisterSW({ immediate: true });

  if (!offlineReady && !needRefresh) return null;

  function dismiss() {
    setOfflineReady(false);
    setNeedRefresh(false);
  }

  return (
    <section className="pwa-prompt" role="status" aria-live="polite" aria-label="Application update status">
      <p>
        {needRefresh
          ? "A new ULMS version is ready. Reload when it is safe to update this workspace."
          : "The ULMS application shell is available for offline loading."}
      </p>
      <div className="pwa-prompt-actions">
        {needRefresh && (
          <button className="pwa-primary" type="button" onClick={() => void updateServiceWorker(true)}>
            Reload to update
          </button>
        )}
        <button type="button" onClick={dismiss}>Dismiss</button>
      </div>
    </section>
  );
}
