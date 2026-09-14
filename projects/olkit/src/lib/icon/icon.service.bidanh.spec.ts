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

  const tra = (ten: string) => firstValueFrom(svc.getIcon(ten));

  it('đối chứng: tên có thật tra được, tên bịa thì không', async () => {
    // Timeout 30s: spec này `await import()` registry icon THẬT — solar nặng
    // 10,7 MB. Mốc 5s mặc định đủ khi máy rảnh nhưng trượt lúc máy bận, nên
    // test đỏ chập chờn và che mất lỗi thật. Không phải mã chậm.

    expect(await tra('star')).toBeTruthy();
    expect(await tra('khong-he-ton-tai-xyz')).toBeFalsy();
  }, 30000);

  /**
   * Đọc thẳng bảng trong service thay vì chép lại danh sách — chép lại thì spec
   * vẫn xanh khi ai đó thêm một bí danh hỏng.
   */
  it('mọi bí danh đều tra ra icon thật', async () => {
    // Timeout 30s: spec này `await import()` registry icon THẬT — solar nặng
    // 10,7 MB. Mốc 5s mặc định đủ khi máy rảnh nhưng trượt lúc máy bận, nên
    // test đỏ chập chờn và che mất lỗi thật. Không phải mã chậm.

    const bang = (svc as unknown as { aliasMap: Record<string, string> }).aliasMap;
    const ten = Object.keys(bang);
    expect(ten.length).toBeGreaterThan(60);

    const hong: string[] = [];
    for (const t of ten) {
      if (!(await tra(t))) hong.push(`${t} -> ${bang[t]}`);
    }
    expect(hong).toEqual([]);
  }, 30000);
});
