import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { OlGalleryItem } from './gallery-item.component';

/**
 * `ol-gallery-item` khai **6 API** mà trước đây KHÔNG spec nào chạm — thư mục
 * `gallery/` có spec nhưng chỉ phủ component cha.
 *
 * `src` là `input.required` nên KHÔNG có mặc định để rơi về. Chính chỗ này
 * từng làm vỡ ảnh trên `/gallery`: playground bind `[src]` vào một khoá không
 * có control nên truyền `undefined`, ra `src=""`, và binding còn đè cả thuộc
 * tính `src=` tĩnh viết ngay bên cạnh.
 */
describe('OlGalleryItem', () => {
  const IMAGE_URL = 'https://picsum.photos/seed/olkit/600/600';

  const build = (props: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlGalleryItem);
    f.componentRef.setInput('src', IMAGE_URL);
    for (const [k, v] of Object.entries(props)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  };

  it('src đi thẳng vào thẻ img', () => {
    expect(build({}).querySelector('img')?.getAttribute('src')).toBe(IMAGE_URL);
  });

  it('alt phát ra thuộc tính alt', () => {
    expect(build({ alt: 'Lễ khai giảng' }).querySelector('img')?.getAttribute('alt')).toBe(
      'Lễ khai giảng',
    );
  });

  it('ảnh tải lười để không chặn hiển thị trang', () => {
    expect(build({}).querySelector('img')?.getAttribute('loading')).toBe('lazy');
  });

  /**
   * Đếm `<div>` trong lớp phủ, KHÔNG đếm toàn bộ thẻ: gốc component nay là
   * `<button>` chứ không còn là `<div>` (đổi 2026-09-17 vì bản cũ có
   * `cursor-pointer` mà 0 phần tử nào tab tới được). Neo test vào tên thẻ gốc
   * làm nó đỏ mỗi lần đổi thẻ, dù ý định — "không có chữ thì không dựng lớp
   * phủ" — chẳng đổi gì.
   */
  it('không có title lẫn subtitle thì KHÔNG sinh lớp phủ rỗng', () => {
    const noCaption = build({});
    expect(noCaption.querySelectorAll('div').length).toBe(0);
    // ĐỐI CHỨNG DƯƠNG: có title thì lớp phủ xuất hiện và mang đúng chữ
    const withTitle = build({ title: 'Khai giảng' });
    expect(withTitle.querySelectorAll('div').length).toBeGreaterThan(0);
    expect(withTitle.textContent).toContain('Khai giảng');
  });

  it('chỉ có subtitle cũng đủ dựng lớp phủ', () => {
    expect(build({ subtitle: '12/09/2026' }).textContent).toContain('12/09/2026');
  });

  it('bấm vào ảnh phát itemClick đúng một lần', () => {
    const f = TestBed.createComponent(OlGalleryItem);
    f.componentRef.setInput('src', IMAGE_URL);
    f.detectChanges();
    let clickCount = 0;
    f.componentInstance.itemClick.subscribe(() => clickCount++);
    // Gốc là `<button>` — xem chú thích ở test lớp phủ phía trên.
    (f.nativeElement as HTMLElement).querySelector('button')!.click();
    expect(clickCount).toBe(1);
  });

  /**
   * Bốn tỉ lệ đi qua `[class.X]`. `aspect-3/4` có dấu `/` trong TÊN class —
   * Angular cắt tên ở dấu CHẤM (`[class.h-1.5]` ra `h-1`), dấu `/` thì không,
   * nhưng đáng khoá lại vì trông giống hệt cái bẫy đã mắc.
   */
  it('mỗi tỉ lệ ra đúng một class, và các tỉ lệ loại trừ nhau', () => {
    const cls = (r: string) => [...(build({ ratio: r }).firstElementChild?.classList ?? [])];
    expect(cls('square')).toContain('aspect-square');
    expect(cls('video')).toContain('aspect-video');
    expect(cls('portrait')).toContain('aspect-3/4');
    // `auto` không tô tỉ lệ nào
    const auto = cls('auto');
    expect(auto.filter((c) => c.startsWith('aspect-'))).toEqual([]);
    // và square không kéo theo class của video
    expect(cls('square')).not.toContain('aspect-video');
  });
});
