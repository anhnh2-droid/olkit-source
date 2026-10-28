import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlProgress } from './progress.component';

/**
 * `ol-progress` KHÔNG khai `host`, nên thẻ tuỳ biến giữ mặc định
 * `display: inline` và bề rộng chạy theo NỘI DUNG.
 *
 * Đo 2026-09-17 trên playground `/progress`: host rộng **140px** trong khi
 * khung cha **831px**. Hàng nhãn dùng `justify-between` nên cũng chỉ 140px, và
 * "Tiến độ ôn tập" **dính liền** "65%" — nhìn ra như nhãn và phần trăm lệch
 * nhau.
 *
 * Thanh thì vẫn vẽ ĐÚNG: đo 91/140 = 65%, khớp nhãn. Quét cả 71 thanh trên
 * trang cũng ra 0 cái lệch quá 1%. Lỗi nằm ở BỀ RỘNG HOST, không phải ở phép
 * tính phần trăm.
 *
 * Sau khi thêm `host: { class: 'block w-full' }`: host 140 → **766px**, nhãn
 * và % cách nhau 626px, thanh vẫn 65%.
 *
 * Cùng quy ước với họ form — `ol-range` và `ol-autocomplete` đều đã chốt
 * `block w-full` vì đúng lý do này.
 *
 * GHI LẠI MỘT GIẢ ĐỊNH SAI đã tự bác bỏ khi sửa: tôi tưởng `[class]="..."`
 * chuỗi GHI ĐÈ `class` tĩnh trên cùng thẻ, làm mất
 * `bg-neutral-quaternary rounded-full overflow-hidden`. Phép đo cho thấy khung
 * vẫn đủ cả bốn class — Angular **GỘP** chúng, không ghi đè. Đã hoàn nguyên
 * thay đổi thừa đó thay vì sửa thứ không hỏng.
 */
@Component({
  standalone: true,
  imports: [OlProgress],
  template: `
    <div class="w-full">
      <ol-progress [progress]="65" label="Tiến độ ôn tập" [showProgress]="true" />
    </div>
  `,
})
class Host {}

describe('OlProgress — host phải trải hết bề rộng cha', () => {
  let f: ComponentFixture<Host>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    el = f.nativeElement as HTMLElement;
    f.detectChanges();
  });

  const p = () => el.querySelector('ol-progress') as HTMLElement;

  it('đối chứng dương: dựng được nhãn và phần trăm', () => {
    expect(p()).toBeTruthy();
    expect(el.textContent).toContain('Tiến độ ôn tập');
    expect(el.textContent).toContain('65%');
  });

  /**
   * Khoá CLASS chứ không khoá px: jsdom không dựng bố cục nên
   * `getBoundingClientRect` trả 0. Phép đo px thật đã làm trên Chrome, ghi ở
   * đầu file.
   */
  it('host mang `block w-full` — thiếu là thẻ co theo nội dung', () => {
    const cls = [...p().classList];
    expect(cls).toContain('block');
    expect(cls).toContain('w-full');
  });

  it('hàng nhãn dùng justify-between — cần host đủ rộng mới tách được hai đầu', () => {
    const labelRow = p().firstElementChild!.firstElementChild as HTMLElement;
    const cls = [...labelRow.classList];
    expect(cls).toContain('flex');
    expect(cls).toContain('justify-between');
  });

  it('thanh vẽ đúng phần trăm được truyền vào', () => {
    const bar = [...p().querySelectorAll('div')].find(
      (d) => (d as HTMLElement).style.width,
    ) as HTMLElement;
    expect(bar.style.width).toBe('65%');
  });

  /**
   * Angular GỘP `class` tĩnh với `[class]` chuỗi — đã đo để chắc, vì nếu ghi
   * đè thì khung mất nền, bo góc và `overflow-hidden`, thanh sẽ tràn ra ngoài
   * góc bo mà build vẫn xanh.
   */
  it('khung giữ ĐỦ cả class tĩnh lẫn class chiều cao từ [class]', () => {
    const bar = [...p().querySelectorAll('div')].find(
      (d) => (d as HTMLElement).style.width,
    ) as HTMLElement;
    const trackClasses = [...bar.parentElement!.classList];
    for (const c of ['bg-neutral-quaternary', 'rounded-full', 'overflow-hidden', 'h-2.5']) {
      expect(trackClasses).toContain(c);
    }
  });
});
