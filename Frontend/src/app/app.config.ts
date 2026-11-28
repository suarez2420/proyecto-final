import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http'; // 👈 1. Importar withInterceptors
import { authInterceptor } from './interceptors/auth.interceptor'; // 👈 2. Importar tu interceptor

export const appConfig: ApplicationConfig = {
  providers: [
    /*provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),*/
    provideRouter(routes),
    // 👇 3. Aquí activamos el interceptor
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
};
