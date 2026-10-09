import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';

import { CORE_ICONS } from './core.icons';
import { OlIconService, provideOlIcons } from './icon.service';

/**
 * Bộ lõi + icon đăng ký — hai đường KHÔNG tải registry theo bộ.
 *
 * Đo 2026-09-29: một app chỉ có ô nhập + select + nút + alert tải 12,9 MB JS vì
 * mỗi icon của component nạp nguyên bộ (Solar 10,4 MB). Nay component tra bộ
 * lõi; nơi dùng import từng icon rồi `provideOlIcons`.
 *
 * `getIconSync` KHÔNG bao giờ tự tải registry — nó chỉ đọc cái đã có. Nên "trả
 * về ngay trên service mới tinh" nghĩa là không cần registry nào.
 */
const FAKE_SVG = '<svg viewBox="0 0 24 24"><path d="M1 1h2"/></svg>';
const html = (v: unknown) =>
  String(
    (v as { changingThisBreaksApplicationSecurity?: string })
      ?.changingThisBreaksApplicationSecurity ?? '',
  );

describe('OlIconService — bộ lõi', () => {
  const fresh = () => {
    TestBed.configureTestingModule({});
    return TestBed.inject(OlIconService);
  };

  it('đối chứng: tên KHÔNG thuộc bộ lõi thì service mới tinh chưa vẽ được (phải tải bộ)', () => {
    expect(CORE_ICONS['solar:4k-bold']).toBeUndefined();
    expect(fresh().getIconSync('solar:4k-bold')).toBeNull();
  });

  it('icon lõi vẽ ngay, không tải registry nào', () => {
    const svc = fresh();
    for (const name of ['close', 'check', 'chevron-down', 'magnifer', 'calendar']) {
      expect(CORE_ICONS[name], name).toBeTruthy();
      expect(html(svc.getIconSync(name)), name).toContain('<svg');
    }
    // Không registry nào bị nạp.
    expect(
      (svc as unknown as { loadedRegistries: Map<string, unknown> }).loadedRegistries.size,
    ).toBe(0);
  });

  it('bộ lõi cho ĐÚNG icon mà đường registry cho (bí danh close → dấu X trần)', async () => {
    const svc = fresh();
    const fromCore = html(svc.getIconSync('close'));
    // Đi đường registry bằng tên chuẩn mà bí danh trỏ tới.
    const fromRegistry = html(await firstValueFrom(svc.getIcon('lucide:x')));
    expect(fromCore).toBe(fromRegistry);
    expect(fromCore).not.toContain('<circle');
  }, 30000);
});

describe('OlIconService — provideOlIcons / register', () => {
  it('provideOlIcons: tên đã đăng ký vẽ ngay, không tải bộ', () => {
    TestBed.configureTestingModule({
      providers: [
        provideOlIcons({ 'solar:my-star': FAKE_SVG }),
        provideOlIcons({ Mine: FAKE_SVG }),
      ],
    });
    const svc = TestBed.inject(OlIconService);
    expect(html(svc.getIconSync('solar:my-star'))).toContain('M1 1h2');
    // Khoá không phân biệt hoa thường; nhiều lần provide đều cộng dồn.
    expect(html(svc.getIconSync('mine'))).toContain('M1 1h2');
    expect(
      (svc as unknown as { loadedRegistries: Map<string, unknown> }).loadedRegistries.size,
    ).toBe(0);
  });

  it('register lúc chạy thay được cả icon lõi, và bỏ cache cũ', () => {
    TestBed.configureTestingModule({});
    const svc = TestBed.inject(OlIconService);
    const before = html(svc.getIconSync('close'));
    expect(before).toContain('<svg');
    svc.register({ close: FAKE_SVG });
    const after = html(svc.getIconSync('close'));
    expect(after).toContain('M1 1h2');
    expect(after).not.toBe(before);
  });
});
