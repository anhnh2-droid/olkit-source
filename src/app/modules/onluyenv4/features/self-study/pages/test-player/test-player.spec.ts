import { Component, Injectable, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StepStatus } from '../../../../shared/models/test.types';
import { DialogService } from '../../../../core/services/dialog.service';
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
    expect(headerEl().textContent).toContain('Ngày thi:');
    expect(cmp.clock()).toMatch(/^\d{2}:\d{2}:\d{2}$/);
    expect(cmp.questions()).toHaveLength(24);
    expect(cmp.details()).toHaveLength(24);
    expect(el.querySelectorAll('app-question-view')).toHaveLength(24);
    expect(el.textContent).toContain('Câu 1');
    expect(el.textContent).toContain('Câu 24');
    expect(el.querySelectorAll('app-question-navigator')).toHaveLength(1);
  });

  it('vừa bắt đầu thì nút Nộp khoá, có lý do 2/3 thời gian', () => {
    setup();
    expect(cmp.submitHint()).toContain('2/3 thời gian');
    const submit = [...headerEl().querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Nộp bài'),
    ) as HTMLButtonElement;
    expect(submit.disabled).toBe(true);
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

  it('bấm vòng tròn số câu thì cuộn tới câu đó', () => {
    setup();
    const scrollIntoView = vi.fn();
    window.HTMLElement.prototype.scrollIntoView = scrollIntoView;
    cmp.scrollTo('TOANTHPT-1~5');
    expect(scrollIntoView).toHaveBeenCalled();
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
    expect(cmp.submitHint()).toBe('');
    cmp.submit();
    expect(cmp.submitOpen()).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('pop-up nộp bài hiện đủ 3 hàng số liệu + mascot, bấm "Nộp bài" thì sang màn kết quả', () => {
    setup(OldStartStore);
    cmp.submit();
    fixture.detectChanges();
    expect(el.textContent).toContain('Bạn muốn nộp bài ngay?');
    expect(el.textContent).toContain('Số câu đã trả lời');
    expect(el.textContent).toContain('Số câu chưa trả lời');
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

  it('hết giờ thì tự nộp, không hỏi', async () => {
    setup(TimeUpStore);
    const confirm = vi.spyOn(TestBed.inject(DialogService), 'confirm');
    fixture.detectChanges();
    await wait(50);
    fixture.detectChanges();
    expect(confirm).not.toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(RESULT);
  });

  it('đề không tồn tại thì báo rõ, rời trang không hỏi', async () => {
    setup(TestSessionStore, 'KHONGCO-1');
    expect(el.textContent).toContain('Không tìm thấy bài kiểm tra');
    expect(await cmp.canLeave()).toBe(true);
  });
});
