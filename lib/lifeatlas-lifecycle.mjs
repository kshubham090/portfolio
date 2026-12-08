// Serialized into served HTML; keep this function independent of module scope.
export function lifeAtlasLifecycle() {
  let checking = false;
  let navigating = false;
  let failures = 0;
  const navigate = path => {
    if (navigating) return;
    navigating = true;
    window.location.replace(path);
  };
  const check = async () => {
    if (checking || navigating) return;
    checking = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch('/api/lifeatlas?status=1', {
        cache: 'no-store', credentials: 'same-origin', signal: controller.signal,
      });
      if (response.status === 410) return navigate('/for-lifeatlas');
      if (!response.ok) throw new Error('Status unavailable');
      const status = await response.json();
      if (status.active === false) return navigate('/for-lifeatlas');
      if (status.active !== true) throw new Error('Invalid status');
      failures = 0;
    } catch {
      failures++;
      if (failures >= 3) navigate('/for-lifeatlas/expired');
    } finally {
      clearTimeout(timeout);
      checking = false;
    }
  };
  window.addEventListener('focus', check);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void check();
  });
  setInterval(() => {
    if (document.visibilityState === 'visible') void check();
  }, 60_000);
  void check();
}
