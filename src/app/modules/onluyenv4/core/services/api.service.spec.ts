import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../environments/environment';
import { ApiService } from './api.service';

/**
 * Khung CRUD quanh `HttpClient`: đúng phương thức, đúng URL (`apiUrl` + đường
 * dẫn, không trùng hay thiếu dấu `/`), đúng tham số truy vấn và thân request.
 */
describe('ApiService', () => {
  let api: ApiService;
  let http: HttpTestingController;
  const base = environment.apiUrl.replace(/\/$/, '');

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ApiService, provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(ApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('đối chứng dương: get gọi GET đúng URL và trả dữ liệu', () => {
    let result: unknown;
    api.get<{ ok: boolean }>('students').subscribe((r) => (result = r));

    const req = http.expectOne(`${base}/students`);
    expect(req.request.method).toBe('GET');
    req.flush({ ok: true });
    expect(result).toEqual({ ok: true });
  });

  it('get gắn tham số truy vấn', () => {
    api.get('tests', { page: 2, subject: 'math' }).subscribe();

    const req = http.expectOne((r) => r.url === `${base}/tests`);
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('subject')).toBe('math');
    req.flush([]);
  });

  it('đường dẫn có hay không có "/" đầu đều ra cùng URL', () => {
    api.get('/a').subscribe();
    api.get('a').subscribe();

    expect(http.match(`${base}/a`)).toHaveLength(2);
  });

  it('post, put, delete dùng đúng phương thức và thân request', () => {
    api.post('a', { x: 1 }).subscribe();
    api.put('a/1', { x: 2 }).subscribe();
    api.delete('a/1').subscribe();

    const [post] = http.match({ method: 'POST', url: `${base}/a` });
    const [put] = http.match({ method: 'PUT', url: `${base}/a/1` });
    const [del] = http.match({ method: 'DELETE', url: `${base}/a/1` });
    expect(post.request.body).toEqual({ x: 1 });
    expect(put.request.body).toEqual({ x: 2 });
    expect(del).toBeTruthy();
    [post, put, del].forEach((r) => r.flush(null));
  });
});
