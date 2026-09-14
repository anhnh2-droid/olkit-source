import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TimelineComponent } from './timeline.component';
import { TimelineItemComponent } from './timeline-item.component';

/**
 * Spec khoá `ol-timeline` (Figma trang ⤷ Timelines): đường dọc dùng
 * `border-default`, chấm mốc dùng `bg-neutral-quaternary` với vòng đệm
 * `border-buffer-medium`.
 */
@Component({
  standalone: true,
  imports: [TimelineComponent, TimelineItemComponent],
  template: `
    <ol-timeline>
      <ol-timeline-item date="01/09" title="Bắt đầu">Nội dung</ol-timeline-item>
      <ol-timeline-item date="02/09" title="Kết thúc">Nội dung</ol-timeline-item>
    </ol-timeline>
  `,
})
class Host {}

describe('TimelineComponent', () => {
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
