import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DeviceMockupComponent, type DeviceType } from './device-mockup.component';

/**
 * Spec khoá ba khung thiết bị của `ol-device-mockup` (Figma trang
 * ⤷ Device mockups): browser · iphone · tablet. Mỗi kiểu render một khung
 * khác nhau, không kiểu nào được hiện cùng lúc với kiểu khác.
 */
describe('DeviceMockupComponent', () => {
  let fixture: ComponentFixture<DeviceMockupComponent>;
  let el: HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DeviceMockupComponent] }).compileComponents();
    fixture = TestBed.createComponent(DeviceMockupComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('mặc định là khung trình duyệt và hiện địa chỉ', () => {
    setInputs({ url: 'https://onluyen.vn' });
    expect(el.textContent).toContain('https://onluyen.vn');
  });

  it('mỗi kiểu chỉ dựng đúng một khung', () => {
    for (const device of ['browser', 'iphone', 'tablet'] as DeviceType[]) {
      setInputs({ device });
      // khung ngoài cùng luôn là đúng một phần tử con của host
      expect({ device, soKhung: el.children.length }).toEqual({ device, soKhung: 1 });
    }
  });

  it('vỏ khung dùng token, không dùng bậc số', () => {
    for (const device of ['browser', 'iphone', 'tablet'] as DeviceType[]) {
      setInputs({ device });
      const wrapper = el.firstElementChild as HTMLElement;
      const rawColors = [...wrapper.classList].filter((c) =>
        /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
          c,
        ),
      );
      expect({ device, mauTho: rawColors }).toEqual({ device, mauTho: [] });
    }
  });

  /**
   * Ba chấm giả lập nút cửa sổ macOS CỐ Ý giữ bậc số: đó là hình minh hoạ
   * thiết bị, không phải màu ngữ nghĩa của design system. Khoá lại để lần rà
   * sau không ai đổi nhầm sang token.
   */
  it('ba chấm cửa sổ macOS giữ bậc số có chủ đích', () => {
    setInputs({ device: 'browser' });
    const html = el.innerHTML;
    expect(html).toContain('bg-red-500');
    expect(html).toContain('bg-amber-500');
    expect(html).toContain('bg-emerald-500');
  });
});
