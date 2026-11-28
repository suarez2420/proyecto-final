import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token');

  // 👇 Rutas públicas que NO necesitan token para funcionar
  const esRutaPublica =
    req.url.includes('/auth/') ||
    req.url.includes('/busqueda') ||
    req.url.includes('/documentos') ||
    req.url.includes('/fotos') ||
    (req.method === 'GET' &&
      (req.url.endsWith('/areas') ||
        req.url.endsWith('/editoriales') ||
        req.url.endsWith('/tipos')));

  // Solo enviamos el token si existe Y la ruta no es pública
  if (token && !esRutaPublica) {
    const clonedReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
    return next(clonedReq);
  }

  return next(req);
};
