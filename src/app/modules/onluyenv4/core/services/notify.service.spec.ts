import { TestBed } from '@angular/core/testing';
import { OlToastService } from '@edmicro/olkit/toast';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotifyService } from './notify.service';

/**
 * Toast dùng chung — khoá vị trí và thời lượng theo loại.
 *
 * Lỗi KHÔNG tự tắt (`duration: 0`): người dùng phải đọc được lý do thất bại,
 * tự tắt sau 4 giây là họ không kịp đọc.
 */
describe('NotifyService', () => {
  const toast = {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
    info: vi.fn(),
  };
  let service: NotifyService;

  beforeEach(() => {
    Object.values(toast).forEach((fn) => fn.mockReset());
    TestBed.configureTestingModule({
      providers: [{ provide: OlToastService, useValue: toast }],
    });
    service = TestBed.inject(NotifyService);
  });

  it('đối chứng dương: success gọi toast ở góc trên phải, tự tắt sau 4 giây', () => {
    service.success('Đã lưu');
    expect(toast.success).toHaveBeenCalledWith('Đã lưu', { position: 'top-right', duration: 4000 });
  });

  it('lỗi không tự tắt', () => {
    service.error('Không lưu được');
    expect(toast.error).toHaveBeenCalledWith('Không lưu được', {
      position: 'top-right',
      duration: 0,
    });
  });

  it('cảnh báo giữ lâu hơn thông tin', () => {
    service.warning('Sắp hết giờ');
    service.info('Bản mẫu');
    expect(toast.warning.mock.calls[0][1].duration).toBe(6000);
    expect(toast.info.mock.calls[0][1].duration).toBe(4000);
  });
});
