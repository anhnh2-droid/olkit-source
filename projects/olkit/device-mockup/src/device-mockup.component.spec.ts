import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlDeviceMockup, type DeviceType } from './device-mockup.component';

/**
 * Spec khoá ba khung thiết bị của `ol-device-mockup` (Figma trang
 * ⤷ Device mockups): browser · iphone · tablet. Mỗi kiểu render một khung
 * khác nhau, không kiểu nào được hiện cùng lúc với kiểu khác.
 */
describe('OlDeviceMockup', () => {
  let fixture: ComponentFixture<OlDeviceMockup>;
  let el: HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlDeviceMockup] }).compileComponents();
    fixture = TestBed.createComponent(OlDeviceMockup);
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
      expect({ device, frameCount: el.children.length }).toEqual({ device, frameCount: 1 });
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
      expect({ device, rawColorNames: rawColors }).toEqual({ device, rawColorNames: [] });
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
    expect(html).toContain('bg-rose-500');
    expect(html).toContain('bg-yellow-500');
    expect(html).toContain('bg-emerald-500');
  });

  /**
   * Nội dung lồng phải lọt vào khung ở CẢ BA kiểu.
   *
   * Bản đầu khai ba `<ng-content>` không `select`, mỗi nhánh `@if` một cái.
   * Angular chỉ chiếu nội dung vào MỘT chỗ duy nhất trong một component, nên
   * hai nhánh sau nhận rỗng — và cả nhánh đầu cũng mất nốt. Hỏng kiểu này im
   * lặng hoàn toàn: build xanh, không cảnh báo, khung vẫn vẽ đủ, chỉ phần ruột
   * trống. Dùng một `<ng-content>` đặt ngoài ba nhánh thì hết.
   */
  it('nội dung lồng lọt vào khung ở cả ba kiểu', async () => {
    @Component({
      standalone: true,
      imports: [OlDeviceMockup],
      template: `<ol-device-mockup [device]="device">
        <p class="noi-dung">Lớp 12A1</p>
      </ol-device-mockup>`,
    })
    class HostComponent {
      device: DeviceType = 'browser';
    }

    for (const device of ['browser', 'iphone', 'tablet'] as DeviceType[]) {
      const host = TestBed.createComponent(HostComponent);
      host.componentInstance.device = device;
      host.detectChanges();
      const slottedEls = (host.nativeElement as HTMLElement).querySelectorAll('.noi-dung');
      expect({ device, count: slottedEls.length }).toEqual({ device, count: 1 });
    }
  });
});
