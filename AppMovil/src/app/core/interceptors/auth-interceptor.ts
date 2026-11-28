import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token');

  // Este mensaje es para que veas en la consola si el interceptor se ejecuta
  console.log('🛡️ Interceptor ejecutándose para:', req.url, '| Token:', token);

  if (token && !req.url.includes('/auth/')) {
    const clonedReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
    return next(clonedReq);
  }

  return next(req);
};
