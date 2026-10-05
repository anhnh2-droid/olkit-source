import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { TOKEN_KEY } from '../../shared/models/storage-keys';
import { StorageService } from '../services/storage.service';

/** Trang đăng nhập — đích khi phiên hết hạn. */
export const LOGIN_URL = '/onluyenv4/login';

/**
 * Lỗi HTTP: 401 thì xoá token cũ và đưa về trang đăng nhập.
 *
 * Lỗi vẫn được ném tiếp cho nơi gọi — màn tự quyết hiện gì (ô lỗi, thử lại).
 * Interceptor không tự bật thông báo: một lỗi mạng có thể làm hỏng nhiều
 * request cùng lúc, và mỗi cái một thông báo là ồn.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const storage = inject(StorageService);
  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        storage.remove(TOKEN_KEY);
        void router.navigateByUrl(LOGIN_URL);
      }
      return throwError(() => error);
    }),
  );
};
