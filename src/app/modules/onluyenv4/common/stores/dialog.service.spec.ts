import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { DialogService } from '../services/dialog.service';

/**
 * Hộp xác nhận dùng chung.
 *
 * Thư viện không có dialog service — `ol-alert-dialog` mở bằng `[(isOpen)]` ở
 * component cha. Service này giữ một hộp ở tầng khung, màn nghiệp vụ chỉ gọi
 * `confirm()` và `await`.
 *
 * Chỗ dễ vỡ nhất là **lời hứa bị treo**: nếu một nhánh nào đó quên gọi
 * `resolve`, hàm `await dialog.confirm()` của màn kia đứng mãi và người dùng
 * thấy giao diện không phản hồi mà không có lỗi nào trong console.
 */
describe('DialogService', () => {
  let service: DialogService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DialogService);
  });

  it('đối chứng dương: mặc định không có hộp nào mở', () => {
    expect(service.current()).toBeNull();
  });

  it('gọi confirm thì hộp mở với đúng nội dung', () => {
    void service.confirm({ heading: 'Xoá lớp?', description: 'Không khôi phục được.' });

    const current = service.current();
    expect(current).not.toBeNull();
    expect(current!.heading).toBe('Xoá lớp?');
    expect(current!.description).toBe('Không khôi phục được.');
  });

  it('mặc định sắc thái là danger — phần lớn hộp xác nhận chặn thao tác phá huỷ', () => {
    void service.confirm({ heading: 'Xoá?' });

    expect(service.current()!.tone).toBe('danger');
  });

  it('truyền sắc thái riêng thì không bị mặc định đè', () => {
    void service.confirm({ heading: 'Đăng xuất?', tone: 'warning' });

    expect(service.current()!.tone).toBe('warning');
  });

  it('bấm xác nhận trả true và đóng hộp', async () => {
    const answer = service.confirm({ heading: 'Xoá?' });

    service.accept();

    await expect(answer).resolves.toBe(true);
    expect(service.current()).toBeNull();
  });

  it('bấm huỷ trả false và đóng hộp', async () => {
    const answer = service.confirm({ heading: 'Xoá?' });

    service.dismiss();

    await expect(answer).resolves.toBe(false);
    expect(service.current()).toBeNull();
  });

  /**
   * Mở hộp thứ hai khi hộp đầu chưa trả lời.
   *
   * Không xếp hàng: hai hộp chồng nhau là dấu hiệu luồng thao tác sai, và xếp
   * hàng chỉ giấu lỗi đó đi. Nhưng hộp cũ PHẢI được trả lời `false`, nếu không
   * lời gọi `await` kia treo vĩnh viễn.
   */
  it('mở hộp mới khi hộp cũ chưa trả lời: hộp cũ nhận false, không treo', async () => {
    const first = service.confirm({ heading: 'Hộp một' });
    const second = service.confirm({ heading: 'Hộp hai' });

    await expect(first).resolves.toBe(false);
    expect(service.current()!.heading).toBe('Hộp hai');

    service.accept();
    await expect(second).resolves.toBe(true);
  });

  it('gọi accept khi không có hộp nào thì không nổ', () => {
    expect(() => service.accept()).not.toThrow();
    expect(() => service.dismiss()).not.toThrow();
  });
});
