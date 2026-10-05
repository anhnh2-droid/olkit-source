import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

type QueryParams = Record<
  string,
  string | number | boolean | readonly (string | number | boolean)[]
>;

/**
 * Bọc `HttpClient` cho bốn thao tác CRUD, gắn sẵn `environment.apiUrl`.
 *
 * ## Chưa màn nào gọi
 *
 * Chưa có backend — màn vẫn đọc dữ liệu mẫu đồng bộ ở `core/data/`. Đây là
 * khung để khi nối API chỉ thay thân hàm đọc dữ liệu của màn.
 *
 * ## Vì sao không `providedIn: 'root'`
 *
 * `HttpClient` (kèm interceptor) chỉ cấp ở route gốc `ONLUYENV4_ROUTES`, không
 * ở `app.config.ts` của docs app. Service cấp ở root sẽ tìm `HttpClient` trong
 * injector gốc và lỗi `NullInjectorError`. Nên service cấp cùng chỗ với
 * `provideHttpClient` (xem `onluyenv4.routes.ts`).
 */
@Injectable()
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  get<T>(path: string, params?: QueryParams): Observable<T> {
    return this.http.get<T>(this.url(path), {
      params: params && new HttpParams({ fromObject: params }),
    });
  }

  post<T>(path: string, body: unknown): Observable<T> {
    return this.http.post<T>(this.url(path), body);
  }

  put<T>(path: string, body: unknown): Observable<T> {
    return this.http.put<T>(this.url(path), body);
  }

  delete<T>(path: string): Observable<T> {
    return this.http.delete<T>(this.url(path));
  }

  private url(path: string): string {
    return `${this.baseUrl.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
  }
}
