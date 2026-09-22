import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { HomePageComponent } from './home-page.component';
import { AssignmentStatus, MissionStatus, type Mission } from '../../../../data/api.types';

/**
 * Trang chủ học sinh.
 *
 * ## Vì sao chờ bằng `await`, không dùng `fakeAsync`
 *
 * Dự án chạy **zoneless** (`provideZonelessChangeDetection`), mà `fakeAsync`
 * cần `zone.js/testing` — gọi nó ra lỗi "zone-testing.js is needed" ngay ở
 * mức nạp tệp, cả bộ test đỏ chứ không riêng một ca.
 *
 * Nên chờ bằng `await wait(...)` với độ trễ thật. Tầng dữ liệu giả trả
 * `of(...).pipe(delay(600))`; độ trễ đó là CỐ Ý (xem `data/mock.helper.ts`) để
 * khung xương kịp hiện, nên test sống chung với nó chứ không gỡ đi.
 *
 * ## jsdom đo được gì
 *
 * Không đo được CSS hay bố cục. Đo được: trạng thái tải, phép lọc, phép tính,
 * và việc suy lại trạng thái nhiệm vụ theo thời gian. Phần giao diện đã đo
 * trên Chrome — xem chú thích cuối file.
 */

/** Chờ thật, vì zoneless không dùng được `tick()`. */
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('HomePageComponent', () => {
  let fixture: ComponentFixture<HomePageComponent>;
  let component: HomePageComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomePageComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePageComponent);
    component = fixture.componentInstance;
  });

  it('đối chứng dương: dựng được và mọi khối bắt đầu ở trạng thái đang tải', () => {
    expect(component).toBeTruthy();
    expect(component.loadingReport()).toBe(true);
    expect(component.loadingAssignments()).toBe(true);
    expect(component.loadingMissions()).toBe(true);
    expect(component.loadingCourses()).toBe(true);
    expect(component.loadingSubjects()).toBe(true);
  });

  it('dữ liệu chưa về thì chưa có gì để hiện — khung xương phải kịp vẽ', async () => {
    fixture.detectChanges();
    await wait(300); // chưa đủ 600ms

    expect(component.loadingReport()).toBe(true);
    expect(component.practiceReport()).toBeNull();

    await wait(400); // đủ 700ms
    expect(component.loadingReport()).toBe(false);
  });

  it('sau độ trễ, cả năm khối đều có dữ liệu', async () => {
    fixture.detectChanges();
    await wait(700);

    expect(component.practiceReport()).not.toBeNull();
    expect(component.assignments().length).toBeGreaterThan(0);
    expect(component.missions().length).toBeGreaterThan(0);
    expect(component.courses().length).toBeGreaterThan(0);
    expect(component.subjects().length).toBeGreaterThan(0);

    expect(component.loadingReport()).toBe(false);
    expect(component.loadingAssignments()).toBe(false);
  });

  describe('thống kê học tập', () => {
    it('tỉ lệ đúng chia cho TỔNG câu, không chỉ câu đã trả lời', async () => {
      fixture.detectChanges();
      await wait(700);

      const report = component.practiceReport()!;
      const expected = Math.round((report.totalCorrect / report.totalQuestion) * 100);

      // Câu bỏ qua vẫn là câu đã gặp — chia cho `totalCorrect + totalSkip` sẽ
      // ra tỉ lệ cao giả tạo.
      expect(component.accuracy()).toBe(expected);
      expect(component.accuracy()).toBeLessThan(100);
    });

    it('giờ luyện đổi từ giây sang giờ', async () => {
      fixture.detectChanges();
      await wait(700);

      const seconds = component.practiceReport()!.totalTimePractice;
      expect(component.practiceHours()).toBe(Math.round(seconds / 3600));
    });

    it('không có dữ liệu thì tỉ lệ là 0, không phải NaN', () => {
      // Chưa tải xong nên `practiceReport()` còn null — phép chia phải chịu
      // được ca đó, nếu không giao diện hiện "NaN%".
      expect(component.accuracy()).toBe(0);
      expect(component.practiceHours()).toBe(0);
    });
  });

  describe('bài tập sắp hạn', () => {
    it('lọc bỏ bài đã chấm xong và bài chưa mở', async () => {
      fixture.detectChanges();
      await wait(700);

      const all = component.assignments();
      const pending = component.pendingAssignments();

      // Đối chứng: dữ liệu mẫu PHẢI có cả hai loại bị lọc, nếu không phép lọc
      // không được kiểm thật sự.
      expect(all.some((item) => item.status === AssignmentStatus.Done)).toBe(true);
      expect(all.some((item) => item.status === AssignmentStatus.NotOpen)).toBe(true);

      expect(pending.length).toBeLessThan(all.length);
      expect(pending.every((item) => item.status !== AssignmentStatus.Done)).toBe(true);
      expect(pending.every((item) => item.status !== AssignmentStatus.NotOpen)).toBe(true);
    });

    it('sắp xếp theo hạn gần nhất trước', async () => {
      fixture.detectChanges();
      await wait(700);

      const deadlines = component.pendingAssignments().map((item) => item.timeEnd);
      const sorted = [...deadlines].sort((a, b) => a - b);

      expect(deadlines).toEqual(sorted);
    });

    it('mỗi trạng thái có nhãn và sắc thái, không rơi vào undefined', async () => {
      fixture.detectChanges();
      await wait(700);

      // Tám trạng thái, duyệt hết — thiếu một nhánh trong `switch` thì hàm trả
      // `undefined` và huy hiệu mất màu mà không ai báo lỗi.
      const statuses = [0, 1, 2, 3, 4, 5, 6, 7] as AssignmentStatus[];
      for (const status of statuses) {
        expect(component.assignmentLabel(status), `nhãn cho trạng thái ${status}`).toBeTruthy();
        expect(component.assignmentTheme(status), `màu cho trạng thái ${status}`).toBeTruthy();
      }
    });
  });

  describe('nhiệm vụ — suy lại trạng thái theo thời gian', () => {
    const mission = (status: MissionStatus, endOffsetSeconds: number): Mission => ({
      _id: 'x',
      title: 'Thử',
      classSubjectName: 'Lớp thử',
      statusMission: status,
      endTime: Math.floor(Date.now() / 1000) + endOffsetSeconds,
    });

    /**
     * Backend KHÔNG tự cập nhật trạng thái theo thời gian — một nhiệm vụ quá
     * hạn vẫn trả "đang làm". Giao diện phải tự suy, nếu không người dùng thấy
     * "đang làm" cho việc đã hết hạn từ hôm qua.
     */
    it('quá hạn mà vẫn "đang làm" thì hiện là hết hạn', () => {
      expect(component.missionStatus(mission(MissionStatus.Doing, -3600))).toBe(
        MissionStatus.Expired,
      );
    });

    it('quá hạn mà ĐÃ XONG thì giữ nguyên "đã hoàn thành"', () => {
      // Làm xong rồi thì hạn trôi qua không biến nó thành thất bại.
      expect(component.missionStatus(mission(MissionStatus.Done, -3600))).toBe(MissionStatus.Done);
    });

    it('còn hạn thì giữ nguyên trạng thái backend trả về', () => {
      expect(component.missionStatus(mission(MissionStatus.Doing, 3600))).toBe(MissionStatus.Doing);
      expect(component.missionStatus(mission(MissionStatus.ToDo, 3600))).toBe(MissionStatus.ToDo);
    });

    it('mọi trạng thái đều có nhãn và màu', () => {
      for (const status of [0, 1, 2, 3] as MissionStatus[]) {
        const item = mission(status, 3600);
        expect(component.missionLabel(item)).toBeTruthy();
        expect(component.missionTheme(item)).toBeTruthy();
      }
    });
  });

  describe('môn học', () => {
    it('chỉ hiện môn đã mở khoá, sắp theo thứ tự khai báo', async () => {
      fixture.detectChanges();
      await wait(700);

      const all = component.subjects();
      const shown = component.accessibleSubjects();

      // Đối chứng: dữ liệu mẫu phải có môn bị khoá, nếu không phép lọc vô nghĩa
      expect(all.some((subject) => !subject.isAccess)).toBe(true);

      expect(shown.every((subject) => subject.isAccess)).toBe(true);
      expect(shown.length).toBeLessThan(all.length);

      const orders = shown.map((subject) => subject.order);
      expect(orders).toEqual([...orders].sort((a, b) => a - b));
    });
  });
});

/*
 * Đo trên Chrome (cổng 4201, `/onluyenv4`):
 *
 *   khung xương 51 phần tử → 0 sau khi dữ liệu về (độ trễ giả hoạt động)
 *   17 thẻ · 11 huy hiệu · 1907 ký tự nội dung
 *   11/11 mục menu điều hướng đúng và tự tô sáng
 *   0 lỗi console
 */
