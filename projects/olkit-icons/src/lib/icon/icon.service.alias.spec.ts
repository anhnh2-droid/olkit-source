import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { OlIconService } from './icon.service';

/**
 * Mọi bí danh trong `aliasMap` phải tra ra icon THẬT.
 *
 * `missing-icons-report.txt` (11/09/2026) liệt 143 tên "thiếu" khi registry mới
 * có 10.860 khoá. Kiểm lại với 13.179 khoá: 47 tên nay đã có, phần còn lại là
 * **tên khác của icon đã tồn tại** — thêm bí danh rẻ hơn nhập thêm SVG.
 *
 * Bí danh trỏ sai thì `ol-icon` **không báo lỗi**, chỉ render một ô trống — đúng
 * họ với icon ma. Spec này khoá cả bảng, không chỉ vài mục.
 */
describe('OlIconService — bí danh', () => {
  let svc: OlIconService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    svc = TestBed.inject(OlIconService);
  });

  const lookup = (name: string) => firstValueFrom(svc.getIcon(name));

  it('đối chứng: tên có thật tra được, tên bịa thì không', async () => {
    // Timeout 30s: spec này `await import()` registry icon THẬT — solar nặng
    // 10,7 MB. Mốc 5s mặc định đủ khi máy rảnh nhưng trượt lúc máy bận, nên
    // test đỏ chập chờn và che mất lỗi thật. Không phải mã chậm.

    expect(await lookup('star')).toBeTruthy();
    expect(await lookup('khong-he-ton-tai-xyz')).toBeFalsy();
  }, 30000);

  /**
   * Đọc thẳng bảng trong service thay vì chép lại danh sách — chép lại thì spec
   * vẫn xanh khi ai đó thêm một bí danh hỏng.
   */
  it('mọi bí danh đều tra ra icon thật', async () => {
    // Timeout 30s: spec này `await import()` registry icon THẬT — solar nặng
    // 10,7 MB. Mốc 5s mặc định đủ khi máy rảnh nhưng trượt lúc máy bận, nên
    // test đỏ chập chờn và che mất lỗi thật. Không phải mã chậm.

    const aliasTable = (svc as unknown as { aliasMap: Record<string, string> }).aliasMap;
    const aliasNames = Object.keys(aliasTable);
    expect(aliasNames.length).toBeGreaterThan(60);

    const broken: string[] = [];
    for (const t of aliasNames) {
      if (!(await lookup(t))) broken.push(`${t} -> ${aliasTable[t]}`);
    }
    expect(broken).toEqual([]);
  }, 30000);

  /**
   * `check` và `minus` phải là dấu THUẦN, không vòng tròn bao quanh.
   *
   * `solar.registry.ts` (file SINH TỰ ĐỘNG) ánh xạ cả hai sang biến thể
   * `*_CIRCLE_LINEAR`. Đo /checkbox-radio 2026-09-16: 10/10 ô đã chọn render
   * `<circle r="10">`, trong khi Figma `Checkbox input, Checked=True`
   * (#1149:54710) vẽ MỘT path đặc, không circle.
   *
   * Sửa bằng aliasMap chứ không sửa registry — registry sinh lại là mất.
   */
  it('check và minus KHÔNG có vòng tròn bao quanh', async () => {
    for (const name of ['check', 'minus']) {
      const html = String(await lookup(name));
      expect(html, `icon ${name} phải tra được`).toBeTruthy();
      expect(html.includes('<circle'), `icon ${name} không được có <circle>`).toBe(false);
    }
  }, 30000);

  /**
   * Đối chứng ÂM cho test trên: `info` PHẢI còn vòng tròn — chữ "i" trong
   * tròn là hình dáng tự nhiên của nó, không phải khung thừa. Thiếu đối chứng
   * này thì một thay đổi làm mọi icon mất `<circle>` vẫn báo ĐẠT.
   */
  it('đối chứng: info vẫn giữ vòng tròn', async () => {
    const html = String(await lookup('info'));
    expect(html).toBeTruthy();
    expect(html.includes('<circle')).toBe(true);
  }, 30000);
});
