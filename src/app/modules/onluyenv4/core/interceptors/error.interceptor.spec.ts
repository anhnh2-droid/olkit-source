import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TOKEN_KEY } from '../../shared/models/storage-keys';
import { StorageService } from '../services/storage.service';
import { LOGIN_URL, errorInterceptor } from './error.interceptor';

/**
 * 401 → xoá token, về trang đăng nhập. Lỗi khác để nguyên. Cả hai trường hợp
 * lỗi đều được ném tiếp cho nơi gọi.
 */
describe('errorInterceptor', () => {
  let http: HttpClient;
  let ctrl: HttpTestingController;
  let storage: StorageService;
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    ctrl = TestBed.inject(HttpTestingController);
    storage = TestBed.inject(StorageService);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
  });

  afterEach(() => ctrl.verify());

  function failWith(status: number) {
    let error: unknown;
    http.get('/x').subscribe({ error: (e) => (error = e) });
    ctrl.expectOne('/x').flush(null, { status, statusText: 'ERR' });
    return error as { status: number };
  }

  it('đối chứng dương: 401 xoá token và về trang đăng nhập', () => {
    storage.set(TOKEN_KEY, 'old');

    const error = failWith(401);

    expect(navigate).toHaveBeenCalledWith(LOGIN_URL);
    expect(storage.get(TOKEN_KEY)).toBeNull();
    expect(error.status).toBe(401);
  });

  it('lỗi khác 401 không chuyển trang, không xoá token, vẫn ném tiếp', () => {
    storage.set(TOKEN_KEY, 'keep');

    const error = failWith(500);

    expect(navigate).not.toHaveBeenCalled();
    expect(storage.get(TOKEN_KEY)).toBe('keep');
    expect(error.status).toBe(500);
  });
});
