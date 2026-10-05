import type { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TOKEN_KEY } from '../../shared/models/storage-keys';
import { StorageService } from '../services/storage.service';

/**
 * Gắn `Authorization: Bearer <token>` vào mọi request khi đã có token.
 *
 * Chưa có token (chưa đăng nhập) thì để nguyên request — API công khai vẫn
 * gọi được, còn API cần quyền sẽ trả 401 cho `errorInterceptor` xử lý.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(StorageService).get<string>(TOKEN_KEY);
  if (!token) return next(req);
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
