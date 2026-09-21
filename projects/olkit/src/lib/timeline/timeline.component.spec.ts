import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { OlTimeline } from './timeline.component';
import { OlTimelineItem } from './timeline-item.component';

/**
 * Spec khoá `ol-timeline` (Figma trang ⤷ Timelines): đường dọc dùng
 * `border-default`, chấm mốc dùng `bg-neutral-quaternary` với vòng đệm
 * `border-buffer-medium`.
 */
@Component({
  standalone: true,
  imports: [OlTimeline, OlTimelineItem],
  template: `
    <ol-timeline>
      <ol-timeline-item date="01/09" title="Bắt đầu">Nội dung</ol-timeline-item>
      <ol-timeline-item date="02/09" title="Kết thúc">Nội dung</ol-timeline-item>
    </ol-timeline>
  `,
})
class Host {}

describe('OlTimeline', () => {
  it('đường dọc dùng token viền', () => {
    const f = TestBed.configureTestingModule({ imports: [Host] }).createComponent(Host);
    f.detectChanges();

    const list = (f.nativeElement as HTMLElement).querySelector('ol') as HTMLElement;
    expect([...list.classList]).toEqual(expect.arrayContaining(['border-s', 'border-default']));
  });

  it('mỗi mốc có chấm tròn dùng token, có vòng đệm', () => {
    const f = TestBed.configureTestingModule({ imports: [Host] }).createComponent(Host);
    f.detectChanges();

    const dots = [
      ...(f.nativeElement as HTMLElement).querySelectorAll('li > div'),
    ] as HTMLElement[];
    expect(dots.length).toBe(2);
    for (const c of dots) {
      expect([...c.classList]).toEqual(
        expect.arrayContaining(['bg-neutral-quaternary', 'rounded-full', 'border-buffer-medium']),
      );
    }
  });

  it('không còn tên màu thô', () => {
    const f = TestBed.configureTestingModule({ imports: [Host] }).createComponent(Host);
    f.detectChanges();

    const rawColors = [...(f.nativeElement as HTMLElement).querySelectorAll('*')]
      .flatMap((n) => [...n.classList])
      .filter((c) =>
        /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
          c,
        ),
      );
    expect([...new Set(rawColors)]).toEqual([]);
  });
});

describe('OlTimelineItem — ngày dùng màu đọc được ở cả hai chế độ', () => {
  /**
   * Figma `ol-timeline-item`: ngày là **12px Medium, màu text-heading** — cùng
   * màu với tiêu đề (18px Semi Bold), phân cấp bằng cỡ chữ và độ đậm chứ không
   * bằng màu nhạt.
   *
   * Mã cũ dùng `text-fg-disabled`. Token đó ở chế độ tối TỐI ĐI
   * (#99a1af sáng → #4a5565 tối) vì nó dành cho trạng thái vô hiệu — đúng ý
   * đồ Figma cho ca vô hiệu, nhưng sai khi tô chữ người dùng phải đọc. Đo
   * /timeline ở dark: tương phản **2,66** trên chuẩn 4,5.
   */
  it('ngày KHÔNG dùng token dành cho trạng thái vô hiệu', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const time = (f.nativeElement as HTMLElement).querySelector('time');
    expect(time).not.toBeNull();
    expect(time!.className).not.toContain('text-fg-disabled');
  });

  it('ngày theo Figma: text-xs font-medium text-heading', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const cls = (f.nativeElement as HTMLElement).querySelector('time')!.className.split(/\s+/);
    for (const c of ['text-xs', 'font-medium', 'text-heading']) expect(cls).toContain(c);
  });

  it('ngày nhỏ hơn và nhẹ hơn tiêu đề — phân cấp bằng cỡ, không bằng màu', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    const ngay = el.querySelector('time')!.className;
    const headingClass = el.querySelector('h1, h2, h3, h4, h5, h6')!.className;
    expect(ngay).toContain('text-xs');
    expect(headingClass).toContain('text-lg');
    // cùng màu — đây là điểm mấu chốt của phân cấp theo Figma
    expect(ngay).toContain('text-heading');
    expect(headingClass).toContain('text-heading');
  });
});
