import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TOKEN_KEY } from '../../shared/models/storage-keys';
import { StorageService } from '../services/storage.service';
import { authInterceptor } from './auth.interceptor';

/** Có token thì gắn `Bearer`, chưa có thì để request nguyên vẹn. */
describe('authInterceptor', () => {
  let http: HttpClient;
  let ctrl: HttpTestingController;
  let storage: StorageService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    ctrl = TestBed.inject(HttpTestingController);
    storage = TestBed.inject(StorageService);
  });

  afterEach(() => ctrl.verify());

  it('đối chứng dương: có token thì gắn Authorization: Bearer <token>', () => {
    storage.set(TOKEN_KEY, 'abc');
    http.get('/x').subscribe();

    const req = ctrl.expectOne('/x');
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc');
    req.flush(null);
  });

  it('chưa có token thì không gắn header', () => {
    http.get('/x').subscribe();

    const req = ctrl.expectOne('/x');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush(null);
  });
});
