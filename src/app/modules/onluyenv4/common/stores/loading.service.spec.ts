import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { LoadingService } from '../services/loading.service';

/**
 * Hai kiểu "đang tải".
 *
 * Phần quan trọng nhất là **đếm việc chứ không đặt cờ**. Hai thao tác chạy song
 * song, thao tác xong trước không được gỡ lớp phủ khi thao tác kia còn chạy —
 * cờ boolean sẽ gỡ sớm, và người dùng bấm được vào giữa lúc dữ liệu đang đổi.
 *
 * Thanh tải ở đỉnh do `OlProgressBarService` của thư viện lo và đã có test
 * riêng ở đó; ở đây chỉ kiểm phần lớp phủ và việc dọn dẹp.
 */
describe('LoadingService', () => {
  let service: LoadingService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    service = TestBed.inject(LoadingService);
  });

  it('đối chứng dương: mặc định không chặn gì', () => {
    expect(service.blocking()).toBe(false);
  });

  it('block bật lớp phủ kèm lời nhắn', () => {
    service.block('Đang lưu…');

    expect(service.blocking()).toBe(true);
    expect(service.blockingMessage()).toBe('Đang lưu…');
  });

  it('có lời nhắn mặc định khi không truyền', () => {
    service.block();

    expect(service.blockingMessage()).toBeTruthy();
  });

  it('unblock gỡ lớp phủ', () => {
    service.block();
    service.unblock();

    expect(service.blocking()).toBe(false);
  });

  /**
   * Ca gây lỗi mà cờ boolean không chịu được.
   *
   * Hai việc chạy song song: việc A xong trước gọi `unblock()`, nhưng việc B
   * còn chạy. Với cờ boolean, lớp phủ tắt ngay và người dùng bấm được giữa
   * chừng. Với bộ đếm, lớp phủ chỉ tắt khi việc cuối xong.
   */
  it('hai việc song song: chỉ gỡ khi việc CUỐI xong', () => {
    service.block('Việc A');
    service.block('Việc B');

    service.unblock();
    expect(service.blocking(), 'còn việc B nên vẫn phải chặn').toBe(true);

    service.unblock();
    expect(service.blocking()).toBe(false);
  });

  it('unblock thừa không làm bộ đếm âm', () => {
    service.unblock();
    service.unblock();
    service.block();

    // Nếu bộ đếm tụt xuống âm thì một lần `block()` sẽ không đủ kéo lên 1,
    // và lớp phủ không hiện dù đã gọi.
    expect(service.blocking()).toBe(true);
  });

  it('reset gỡ mọi thứ ngay — lối thoát khi một nhánh lỗi quên unblock', () => {
    service.block();
    service.block();
    service.block();

    service.reset();

    expect(service.blocking()).toBe(false);
  });
});
