import { TestBed } from '@angular/core/testing';
import { boDau, stripDiacritics } from './command/command.component';
import { OlOverlayContainer } from './shared/services/overlay-container.service';
import { OlSelect } from './forms/select/select.component';

/**
 * Gác các BÍ DANH `@deprecated` của API đã publish.
 *
 * Ngày 2026-09-21 đổi hàng loạt định danh tiếng Việt sang tiếng Anh. Những
 * tên dưới đây nằm trong `@edmicro/olkit@1.1.1` TRÊN REGISTRY — kiểm bằng
 * `npm pack @edmicro/olkit@1.1.1` rồi đọc `types/*.d.ts`, không đọc `dist/`
 * cục bộ (bản cục bộ là bản chưa publish, luôn khớp mã hiện tại nên không
 * chứng minh được gì).
 *
 * Bỏ một tên ở đây là **breaking change** cho consumer mà repo này không đo
 * được. Không test nào khác chạm tới chúng — chúng vô hình, nên rất dễ bị
 * dọn nhầm ở lượt "xoá mã chết" sau này. File này là thứ duy nhất giữ lại.
 *
 * Xoá một mục CHỈ KHI phát hành bản major và đã ghi trong ghi chú nâng cấp.
 */
describe('Bí danh @deprecated của API đã publish', () => {
  it('boDau là bí danh của stripDiacritics', () => {
    expect(boDau).toBe(stripDiacritics);
    // gọi thật, không chỉ so tham chiếu
    expect(boDau('Đăng nhập')).toBe('dang nhap');
  });

  it('OlOverlayContainer.capZIndex là bí danh của nextZIndex', () => {
    const svc = TestBed.inject(OlOverlayContainer);
    const a = svc.capZIndex();
    const b = svc.nextZIndex();
    // cùng một bộ đếm, không phải hai bộ riêng
    expect(b).toBe(a + 1);
  });

  it('OlOverlayContainer.gan là bí danh của attach', () => {
    const svc = TestBed.inject(OlOverlayContainer);
    const el = document.createElement('div');
    const parent = document.createElement('section');
    parent.appendChild(el);
    document.body.appendChild(parent);

    const detach = svc.gan(el);
    expect(el.parentElement).not.toBe(parent); // đã chuyển vào container
    detach();
    expect(el.parentElement).toBe(parent); // trả về đúng chỗ cũ

    parent.remove();
  });

  it('OlSelect.mo/dong là bí danh của open/close', () => {
    const f = TestBed.createComponent(OlSelect);
    f.detectChanges();
    const cmp = f.componentInstance;

    expect(cmp.isOpen()).toBe(false);
    cmp.mo();
    expect(cmp.isOpen()).toBe(true);
    cmp.dong();
    expect(cmp.isOpen()).toBe(false);
  });
});
