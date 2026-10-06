import { describe, expect, it } from 'vitest';
import { APP_VERSION } from '../../shared/models/app-version';
import { CHANGE_TYPE_LABELS } from '../../shared/models/changelog.types';
import { loadReleases } from './changelog-data';

const semver = (v: string) => v.split('.').map(Number);
const newer = (a: string, b: string) => {
  const [x, y] = [semver(a), semver(b)];
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
};

/**
 * Gác nhật ký thay đổi: mỗi lần sửa module phải thêm mục ĐẦU và nâng
 * `APP_VERSION` (luật trong `onluyenv4/CLAUDE.md`).
 */
describe('changelog', () => {
  it('đối chứng dương: có phiên bản, mục đầu có thay đổi', async () => {
    const releases = await loadReleases();
    expect(releases.length).toBeGreaterThan(0);
    expect(releases[0].changes.length).toBeGreaterThan(0);
  });

  it('APP_VERSION khớp phiên bản mới nhất trong changelog.json', async () => {
    expect((await loadReleases())[0].version).toBe(APP_VERSION);
  });

  it('mới nhất đứng đầu: phiên bản giảm dần, không trùng; ngày không tăng', async () => {
    const releases = await loadReleases();
    for (let i = 1; i < releases.length; i++) {
      expect(newer(releases[i - 1].version, releases[i].version), releases[i].version).toBe(true);
      expect(releases[i - 1].date >= releases[i].date).toBe(true);
    }
  });

  it('mỗi phiên bản: semver, ngày YYYY-MM-DD, có tóm tắt + phiên bản olkit', async () => {
    for (const r of await loadReleases()) {
      expect(r.version).toMatch(/^\d+\.\d+\.\d+$/);
      expect(r.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(r.olkit).toMatch(/^\d+\.\d+\.\d+$/);
      expect(r.summary.length).toBeGreaterThan(0);
    }
  });

  it('mỗi thay đổi: loại hợp lệ, có nội dung, có danh sách file (đường dẫn trong module)', async () => {
    for (const r of await loadReleases()) {
      for (const c of r.changes) {
        expect(Object.keys(CHANGE_TYPE_LABELS), `${r.version}: ${c.text}`).toContain(c.type);
        expect(c.text.trim().length).toBeGreaterThan(0);
        expect(Array.isArray(c.files)).toBe(true);
        for (const f of c.files) expect(f.startsWith('src/'), f).toBe(false);
        if (c.details !== undefined) {
          expect(Array.isArray(c.details), c.text).toBe(true);
          for (const line of c.details) expect(line.trim().length, c.text).toBeGreaterThan(0);
        }
      }
    }
  });

  it('ghi đầy đủ: phần lớn thay đổi có chi tiết (details)', async () => {
    const all = (await loadReleases()).flatMap((r) => r.changes);
    const withDetails = all.filter((c) => c.details?.length).length;
    expect(withDetails / all.length).toBeGreaterThan(0.9);
  });
});
