import { isDevMode } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig)
  .then(async () => {
    if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) return;
    if (isDevMode()) {
      // Do not let the offline cache shadow Vite/HMR assets: that made previews appear stale.
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map(registration => registration.unregister()));
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.filter(key => key.startsWith('fsdl-static-')).map(key => caches.delete(key)));
      }
      return;
    }
    navigator.serviceWorker.register(new URL('sw.js', document.baseURI)).catch(() => console.info('Offline support will be available after a successful installation.'));
  })
  .catch((err) => console.error(err));
