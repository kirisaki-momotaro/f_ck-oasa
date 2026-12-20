import { isDevMode, provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServiceWorker } from '@angular/service-worker';
import { App } from './app/app';

bootstrapApplication(App, {
  providers: [provideZonelessChangeDetection(),
    provideServiceWorker('ngsw-worker.js', {enabled: !isDevMode()})]
});
