import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FooterComponent } from './footer.component';

/**
 * Spec khoá `ol-footer`. Component này trước đó KHÔNG có spec nào — là thư mục
 * duy nhất trong `lib/` thiếu (ngoài `shared/` vốn là hạ tầng).
 *
 * `ol-footer` KHÔNG có node Figma: tra toàn file chỉ thấy `ol-modal-footer` và
 * `ol-drawer-footer`, là hai thứ khác hẳn. Nên spec khoá theo **hành vi đang
 * công bố trong bảng API của trang docs**, không khoá theo thiết kế.
 */
describe('FooterComponent', () => {
  let fixture: ComponentFixture<FooterComponent>;
  let el: HTMLElement;

  const khung = () => el.querySelector('footer > div') as HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FooterComponent] }).compileComponents();
    fixture = TestBed.createComponent(FooterComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('dựng thẻ footer để bộ đọc màn hình nhận đúng vùng', () => {
    expect(el.querySelector('footer')).not.toBeNull();
  });

  it('vỏ dùng token, không dùng bậc số', () => {
    const rawColors = [...(el.querySelector('footer') as HTMLElement).classList].filter((c) =>
      /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
        c,
      ),
    );
    expect(rawColors).toEqual([]);
  });

  /**
   * Bảng API của trang docs công bố `container` "giới hạn nội dung trong khung
   * rộng tối đa và căn giữa". Bản trước khai input nhưng template KHÔNG dùng —
   * khung `max-w-screen-xl mx-auto` bật vô điều kiện, nên `container=false`
   * không đổi gì. Docs hứa một đằng, mã làm một nẻo; build vẫn xanh vì Angular
   * không kiểm input có được đọc hay không.
   */
  it('container=true giới hạn bề ngang và căn giữa', () => {
    setInputs({ container: true });
    const c = [...khung().classList];
    expect(c).toEqual(expect.arrayContaining(['max-w-screen-xl', 'mx-auto']));
  });

  it('container=false trải hết bề ngang, bỏ giới hạn và căn giữa', () => {
    setInputs({ container: false });
    const c = [...khung().classList];
    expect(c).not.toContain('max-w-screen-xl');
    expect(c).not.toContain('mx-auto');
    expect(c).toContain('w-full');
  });
});
