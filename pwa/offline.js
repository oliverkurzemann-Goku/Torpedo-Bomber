(() => {
  const panel = document.getElementById('offline-play');
  if (!panel || !('serviceWorker' in navigator) || !('caches' in window)) return;

  const status = document.getElementById('offline-status');
  const save = document.getElementById('offline-save');
  const remove = document.getElementById('offline-remove');
  const workerURL = new URL('../sw.js', document.currentScript.src);
  const mb = bytes => Math.ceil(bytes / 1e6) + ' MB';
  let local = null;
  let remote = null;
  let busy = false;

  const registration = navigator.serviceWorker.register(workerURL.href);
  registration.catch(() => {});

  async function send(type, progress) {
    await registration;
    const {active} = await navigator.serviceWorker.ready;
    return new Promise((resolve, reject) => {
      const channel = new MessageChannel();
      channel.port1.onmessage = ({data}) => {
        if (typeof data.progress === 'number') {
          progress?.(data);
          return;
        }
        channel.port1.close();
        if (data.error) reject(new Error('Offline storage request failed.'));
        else resolve(data);
      };
      active.postMessage({type}, [channel.port2]);
    });
  }

  function render() {
    const update = local && remote && local.release !== remote.release;
    panel.hidden = false;
    status.textContent = local ? 'Offline ready · Pacific and Rhine'
      : remote ? 'Save both campaigns to play without internet.'
        : 'Connect to the internet to download both campaigns.';
    save.textContent = update ? `Update download (${mb(remote.bytes)})`
      : remote ? `Download for offline play (${mb(remote.bytes)})` : 'Download for offline play';
    save.hidden = Boolean(local && !update);
    save.disabled = busy || !remote;
    remove.hidden = !local;
    remove.disabled = busy;
  }

  async function refresh() {
    if (busy) return;
    try {
      ({local, remote} = await send('status'));
      render();
    } catch {
      panel.hidden = false;
      status.textContent = 'Offline storage is unavailable in this browser.';
    }
  }

  save.addEventListener('click', async () => {
    const oldRelease = local?.release;
    busy = save.disabled = remove.disabled = true;
    status.textContent = 'Preparing download… Keep this screen open.';
    try {
      ({local} = await send('download', ({progress, total}) => {
        status.textContent = `Downloading game files · ${progress} of ${total}`;
      }));
      remote = local;
      if (oldRelease && oldRelease !== local.release) location.reload();
    } catch {
      render();
      status.textContent = local
        ? 'Update interrupted. Your previous download is ready to play.'
        : 'Download interrupted. Check your connection and free storage, then try again.';
    } finally {
      busy = save.disabled = remove.disabled = false;
      if (local && remote?.release === local.release) render();
    }
  });

  remove.addEventListener('click', async () => {
    if (busy) return;
    busy = save.disabled = remove.disabled = true;
    try {
      await send('remove');
      if (navigator.onLine) {
        location.reload();
        return;
      }
      local = null;
      remote = null;
    } catch {
      status.textContent = 'Could not remove the download. Try again.';
      return;
    } finally {
      busy = save.disabled = remove.disabled = false;
    }
    render();
  });

  addEventListener('online', refresh);
  addEventListener('offline', refresh);
  refresh();
})();
