import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { HomeStudent } from './home-student';
import { TRENDING_COVERS } from './trending-tests/trending-tests';
import { AssignmentStatus } from '../../../../shared/models/home.types';

/**
 * Trang chủ học sinh — bản dựng theo Figma.
 *
 * Trang chỉ LẮP RÁP: lấy dữ liệu mẫu rồi chuyển sang thứ component con cần.
 * Phần nhìn từng khối có spec riêng cạnh component đó. Spec này khoá:
 *   1. phép lọc bài tập chưa xong — hero chỉ cần số đếm
 *   2. phép đổi giây → phút cho bài kiểm tra thịnh hành
 *   3. trang chỉ còn ba khối theo Figma
 *
 * Dữ liệu đồng bộ từ `core/data/home.json` nên không phải chờ.
 */
describe('HomeStudent', () => {
  let fixture: ComponentFixture<HomeStudent>;
  let component: HomeStudent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeStudent],
      // Route BẮT HẾT: `openTest()` gọi `navigateByUrl`. Mảng rỗng làm phép
      // điều hướng thất bại bất đồng bộ sau khi TestBed đã huỷ (`NG0205`).
      providers: [provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeStudent);
    component = fixture.componentInstance;
  });

  /** Đối chứng dương: khối này đỏ thì mọi khẳng định bên dưới vô nghĩa. */
  it('có dữ liệu ngay: bài tập và bài kiểm tra thịnh hành', () => {
    expect(component.assignments.length).toBeGreaterThan(0);
    expect(component.trendingTests.length).toBeGreaterThan(0);
  });

  describe('bài tập — hero chỉ cần số đếm', () => {
    it('mẫu phủ đủ 8 trạng thái — mọi nhánh hiển thị đều có dữ liệu', () => {
      const statuses = new Set(component.assignments.map((a) => a.status));
      expect(statuses.size).toBe(8);
    });

    it('mốc thời gian đổi từ độ lệch: bài "Quá hạn" có hạn trong quá khứ', () => {
      const now = Date.now() / 1000;
      const expired = component.assignments.find((a) => a.status === AssignmentStatus.Expired);
      expect(expired!.timeEnd).toBeLessThan(now);
      const todo = component.assignments.find((a) => a.status === AssignmentStatus.ToDo);
      expect(todo!.timeEnd).toBeGreaterThan(now);
    });

    it('lọc bỏ bài đã chấm xong và bài chưa mở', () => {
      const all = component.assignments;
      const pending = component.pendingAssignments();
      expect(all.some((a) => a.status === AssignmentStatus.Done)).toBe(true);
      expect(pending.length).toBeLessThan(all.length);
      for (const item of pending) {
        expect(item.status).not.toBe(AssignmentStatus.Done);
        expect(item.status).not.toBe(AssignmentStatus.NotOpen);
      }
    });
  });

  describe('bài kiểm tra — đổi giây sang phút', () => {
    it('dữ liệu giây, component nhận phút', () => {
      const raw = component.trendingTests;
      const view = component.trendingForView();
      expect(view.length).toBe(raw.length);
      for (let i = 0; i < raw.length; i++) {
        expect(view[i].durationMinutes).toBe(Math.round(raw[i].duration / 60));
      }
      expect(view.some((v) => v.durationMinutes === 60)).toBe(true);
      expect(view.every((v) => v.durationMinutes < 200)).toBe(true);
    });

    it('giữ nguyên tiêu đề, môn, ảnh bìa; đích là danh sách đề', () => {
      const raw = component.trendingTests;
      const view = component.trendingForView();
      for (let i = 0; i < raw.length; i++) {
        expect(view[i].title).toBe(raw[i].title);
        expect(view[i].subject).toBe(raw[i].subjectName);
        expect(view[i].thumbnailUrl).toBe(raw[i].thumbnail);
        expect(view[i].route).toBe('/onluyenv4/self-study/tests');
      }
    });
  });

  /**
   * Ba khối của bản cũ đã gỡ (2026-09-24) theo Figma. Ca này khoá việc gỡ:
   * thêm lại chúng là đi ngược thiết kế, mà build vẫn xanh nên không ai biết.
   */
  it('trang chỉ còn ba khối theo Figma, không còn khối của bản cũ', () => {
    const el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    expect(el.querySelector('app-home-hero')).toBeTruthy();
    expect(el.querySelector('app-onboarding-guide')).toBeTruthy();
    expect(el.querySelector('app-onboarding-modal')).toBeNull();
    expect(el.querySelector('app-streak-bar')).toBeNull();
    expect(el.querySelector('app-explore-grid')).toBeTruthy();
    expect(el.querySelector('app-trending-tests')).toBeTruthy();
    expect(el.querySelector('ol-card')).toBeNull();
    expect(el.textContent).not.toContain('Bài giảng đang học');
    expect(el.textContent).not.toContain('Môn học của bạn');
  });

  /**
   * Dải thịnh hành ở tầng trang: 6 thẻ thật (dữ liệu `home.json`, tất cả
   * `"thumbnail": ""`) đều có ảnh bìa mẫu, không hai ảnh kề nhau trùng.
   */
  it('dải thịnh hành: 6 thẻ đều có ảnh bìa mẫu, không kề trùng', () => {
    const el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    const imgs = [...el.querySelectorAll('app-trending-tests li img')] as HTMLImageElement[];
    expect(imgs.length).toBe(6);
    const srcs = imgs.map((i) => i.getAttribute('src') ?? '');
    for (const s of srcs) expect(TRENDING_COVERS).toContain(s);
    for (let i = 1; i < srcs.length; i++) expect(srcs[i]).not.toBe(srcs[i - 1]);
  });
});
