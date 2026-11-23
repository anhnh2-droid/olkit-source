import { Component, Injectable, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StepStatus } from '../../../../shared/models/test.types';
import { TestSessionStore } from '../../../../core/services/test-session.store';
import { TestPlayer } from './test-player';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const TEST_ID = 'TOANTHPT-1';
const RESULT = ['/onluyenv4/self-study/tests', TEST_ID, 'result'];

/** Đề bắt đầu từ 2 giờ trước — đã qua 2/3 thời gian, nộp được. */
@Injectable()
class OldStartStore extends TestSessionStore {
  override start(testId: string) {
    const info = super.start(testId);
    return { ...info, startTime: info.startTime - 7200 };
  }
}

/** Câu trả về đã hết giờ — đồng hồ 00:00:00. */
@Injectable()
class TimeUpStore extends TestSessionStore {
  override question(testId: string, stepId: string) {
    const q = super.question(testId, stepId);
    return { ...q, endTimeByTest: q.serverTime };
  }
}

/** Câu trả về còn 4 phút — dưới mốc cảnh báo đỏ 5 phút của bản cũ. */
@Injectable()
class AlmostUpStore extends TestSessionStore {
  override question(testId: string, stepId: string) {
    const q = super.question(testId, stepId);
    return { ...q, endTimeByTest: q.serverTime + 240 };
  }
}

describe('TestPlayer', { timeout: 20_000 }, () => {
  let fixture: ComponentFixture<TestPlayer>;
  let el: HTMLElement;
  let cmp: TestPlayer;
  let router: Router;

  function setup(store: typeof TestSessionStore = TestSessionStore, testId = TEST_ID) {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [TestPlayer],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: TestSessionStore, useClass: store },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ testId }) } },
        },
      ],
    });
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(TestPlayer);
    el = fixture.nativeElement;
    cmp = fixture.componentInstance;
    fixture.detectChanges();
  }

  afterEach(() => fixture?.destroy());

  const headerEl = () => el.querySelector('app-player-header') as HTMLElement;

  it('đối chứng dương: header thi trong trang, 24 câu xếp dọc, câu 1 + câu 24', () => {
    setup();
    expect(headerEl().textContent).toContain('Toán');
    // Header mới (user 2026-11-23): hàng 2 = môn · tên đề, KHÔNG ngày thi,
    // KHÔNG pill "Đang trực tuyến".
    expect(headerEl().textContent).toContain('Đề kiểm tra cuối học kì 1');
    expect(headerEl().textContent).not.toContain('Ngày thi:');
    expect(headerEl().textContent).not.toContain('Đang trực tuyến');
    expect(cmp.clock()).toMatch(/^\d{2}:\d{2}:\d{2}$/);
    expect(cmp.questions()).toHaveLength(24);
    expect(cmp.details()).toHaveLength(24);
    expect(el.querySelectorAll('app-question-view')).toHaveLength(24);
    expect(el.textContent).toContain('Câu 1');
    expect(el.textContent).toContain('Câu 24');
    expect(el.querySelectorAll('app-question-navigator')).toHaveLength(1);
  });

  it('tiêu đề phần hiện trước câu đầu mỗi phần (Stitch SC02)', () => {
    setup();
    expect(el.textContent).toContain('Phần 1: Câu hỏi Trắc nghiệm');
    expect(el.textContent).toContain('Phần 2: Câu hỏi Đúng / Sai');
    expect(el.textContent).toContain('Hãy chọn một đáp án đúng nhất cho mỗi câu hỏi.');
    expect(el.textContent).toContain('Trong mỗi ý a, b, c, d ở mỗi câu, hãy chọn Đúng hoặc Sai.');
  });

  it('vừa bắt đầu: nút Nộp KHÔNG khoá, bấm thì toast vàng nhắc thời gian còn lại, tự ẩn sau 4s (Stitch Q8)', async () => {
    setup();
    const submit = [...headerEl().querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Nộp bài'),
    ) as HTMLButtonElement;
    expect(submit.disabled).toBe(false);
    cmp.submit();
    expect(cmp.submitOpen()).toBe(false);
    expect(cmp.earlyToast()).toContain('Bạn có thể nộp bài sau');
    expect(cmp.earlyToast()).toMatch(/\d{2}:\d{2} nữa\./);
    fixture.detectChanges();
    const toast = el.querySelector('[role="status"]') as HTMLElement;
    expect(toast.textContent).toContain('Bạn có thể nộp bài sau');
    expect(toast.className).toContain('bg-warning-soft');
    await wait(4200);
    expect(cmp.earlyToast()).toBeNull();
  });

  it('còn 4 phút: đồng hồ KHÔNG đổi màu đỏ (Stitch SC02 bỏ cảnh báo ≤ 5 phút)', () => {
    setup(AlmostUpStore);
    expect(headerEl().querySelector('.text-fg-danger')).toBeNull();
    expect(cmp.clock()).toMatch(/^00:0[0-4]:\d{2}$/);
  });

  it('← Thoát về danh sách đề', () => {
    setup();
    const exit = headerEl().querySelector(
      'button[aria-label="Thoát bài làm"]',
    ) as HTMLButtonElement;
    exit.click();
    expect(router.navigate).toHaveBeenCalledWith(['/onluyenv4/self-study/tests']);
  });

  it('chọn đáp án thì lưu ngay và ô số câu thành đã làm', () => {
    setup();
    cmp.choose('TOANTHPT-1~0', '1');
    expect(cmp.selectedByStep().get('TOANTHPT-1~0')).toBe('1');
    expect(cmp.questions()[0].status).toBe(StepStatus.Doing);
    const store = TestBed.inject(TestSessionStore);
    expect(store.question(TEST_ID, 'TOANTHPT-1~0').userOptionId).toEqual(['1']);
  });

  it('chọn đáp án thì trạng thái lưu "Đang lưu…" rồi "Đã lưu", chưa chọn thì không hiện (Stitch Q7)', async () => {
    setup();
    expect(cmp.saveStateByStep().get('TOANTHPT-1~0')).toBe('none');
    cmp.choose('TOANTHPT-1~0', '1');
    expect(cmp.saveStateByStep().get('TOANTHPT-1~0')).toBe('saving');
    fixture.detectChanges();
    expect(el.textContent).toContain('Đang lưu…');
    await wait(500);
    expect(cmp.saveStateByStep().get('TOANTHPT-1~0')).toBe('saved');
    fixture.detectChanges();
    expect(el.textContent).toContain('Đã lưu');
  });

  it('chọn Đúng/Sai ở câu 23 thì lưu vào store và ô số câu thành đã làm', () => {
    setup();
    cmp.chooseTrueFalse('TOANTHPT-1~22', 'a', true);
    expect(cmp.details()[22].statements?.[0].userAnswer).toBe(true);
    expect(cmp.questions()[22].status).toBe(StepStatus.Doing);
    const store = TestBed.inject(TestSessionStore);
    expect(store.question(TEST_ID, 'TOANTHPT-1~22').statements?.[0].userAnswer).toBe(true);
  });

  it('đánh dấu rồi bỏ đánh dấu', () => {
    setup();
    cmp.toggleFlag('TOANTHPT-1~0');
    expect(cmp.flaggedByStep().has('TOANTHPT-1~0')).toBe(true);
    cmp.toggleFlag('TOANTHPT-1~0');
    expect(cmp.flaggedByStep().has('TOANTHPT-1~0')).toBe(false);
  });

  it('bấm vòng tròn số câu thì cuộn tới câu đó và đổi ô hiện tại', () => {
    setup();
    const scrollIntoView = vi.fn();
    window.HTMLElement.prototype.scrollIntoView = scrollIntoView;
    cmp.scrollTo('TOANTHPT-1~5');
    expect(scrollIntoView).toHaveBeenCalled();
    expect(cmp.currentStepId()).toBe('TOANTHPT-1~5');
  });

  it('cuộn trang: listener cuộn cập nhật ô đang xem, tới đáy thì câu cuối — fix ring kẹt ở pill cuối (v5)', async () => {
    setup();
    expect(cmp.currentStepId()).toBe('TOANTHPT-1~0');
    window.dispatchEvent(new Event('scroll'));
    await wait(50);
    // jsdom không có layout (scrollHeight = 0) nên luôn coi như đã tới đáy.
    expect(cmp.currentStepId()).toBe('TOANTHPT-1~23');
  });

  it('mở Báo lỗi ghi đúng câu, gửi thì đóng và báo thành công', () => {
    setup();
    const q = cmp.details()[2];
    cmp.openReport(q);
    expect(cmp.reportTarget()).toBe(q);
    expect(cmp.reportOpen()).toBe(true);
    cmp.sendReport({ contentReport: 'Đề sai', error: 0 });
    expect(cmp.reportOpen()).toBe(false);
    expect(cmp.reportTarget()).toBeNull();
  });

  it('đã qua 2/3 thời gian: nộp → mở pop-up xác nhận (chưa nộp ngay)', () => {
    setup(OldStartStore);
    cmp.submit();
    expect(cmp.submitOpen()).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('pop-up nộp bài hiện đủ 3 hàng số liệu + mascot, bấm "Nộp bài" thì sang màn kết quả', () => {
    setup(OldStartStore);
    cmp.submit();
    fixture.detectChanges();
    expect(el.textContent).toContain('Bạn muốn nộp bài ngay?');
    expect(el.textContent).toContain('Số câu đã làm');
    expect(el.textContent).toContain('Số câu chưa làm');
    expect(el.textContent).toContain('Tổng số câu');
    const img = el.querySelector('app-submit-confirm-modal img');
    expect(img?.getAttribute('src')).toContain('submit-mascot.svg');
    cmp.confirmSubmit();
    expect(router.navigate).toHaveBeenCalledWith(RESULT);
  });

  it('bấm "Tiếp tục làm bài" trong pop-up thì đóng, không nộp', () => {
    setup(OldStartStore);
    cmp.submit();
    fixture.detectChanges();
    expect(cmp.submitOpen()).toBe(true);
    const btn = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Tiếp tục làm bài'),
    ) as HTMLButtonElement;
    btn.click();
    expect(cmp.submitOpen()).toBe(false);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('chưa nộp: rời trang thì hỏi bằng pop-up "Rời khỏi bài làm?" (Stitch SC02, Q9)', async () => {
    setup();
    const leaving = cmp.canLeave();
    expect(cmp.leaveOpen()).toBe(true);
    fixture.detectChanges();
    expect(el.textContent).toContain('Rời khỏi bài làm?');
    expect(el.textContent).toContain('Đồng hồ vẫn tiếp tục chạy khi bạn rời đi');
    cmp.cancelLeave();
    await expect(leaving).resolves.toBe(false);
    const leaving2 = cmp.canLeave();
    cmp.confirmLeave();
    await expect(leaving2).resolves.toBe(true);
  });

  it('đóng pop-up rời bài bằng X/nền thì coi như "Ở lại làm bài"', async () => {
    setup();
    const leaving = cmp.canLeave();
    expect(cmp.leaveOpen()).toBe(true);
    cmp.leaveOpen.set(false);
    await wait(10);
    await expect(leaving).resolves.toBe(false);
  });

  it('hết giờ thì tự nộp, không hỏi', async () => {
    setup(TimeUpStore);
    fixture.detectChanges();
    await wait(50);
    fixture.detectChanges();
    expect(router.navigate).toHaveBeenCalledWith(RESULT);
  });

  it('đề không tồn tại thì báo rõ, rời trang không hỏi', async () => {
    setup(TestSessionStore, 'KHONGCO-1');
    expect(el.textContent).toContain('Không tìm thấy bài kiểm tra');
    expect(await cmp.canLeave()).toBe(true);
  });
});
