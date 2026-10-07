import { Component, Injectable, inject, provideZonelessChangeDetection } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StepStatus } from '../../../../shared/models/test.types';
import { DialogService } from '../../../../core/services/dialog.service';
import { TestSessionStore } from '../../../../core/services/test-session.store';
import { HeaderSlotStore } from '../../../../core/services/header-slot.store';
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

/**
 * Thanh làm bài vẽ ở HEADER của khung (`appHeaderContent` → `HeaderSlotStore`),
 * không trong thân màn. Ở test không có khung, nên dựng một "header" giả vẽ
 * đúng template màn đã đăng ký.
 */
@Component({
  standalone: true,
  imports: [NgTemplateOutlet],
  template: `@if (slot.content(); as tpl) {
    <ng-container [ngTemplateOutlet]="tpl" />
  }`,
})
class HeaderOutlet {
  readonly slot = inject(HeaderSlotStore);
}

describe('TestPlayer', { timeout: 20_000 }, () => {
  let fixture: ComponentFixture<TestPlayer>;
  let el: HTMLElement;
  let cmp: TestPlayer;
  let router: Router;
  let headerFixture: ComponentFixture<HeaderOutlet>;
  /** Phần tử "header" giả — nơi thanh làm bài thật sự hiện. */
  const headerEl = () => {
    headerFixture.detectChanges();
    return headerFixture.nativeElement as HTMLElement;
  };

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
    headerFixture = TestBed.createComponent(HeaderOutlet);
    fixture.detectChanges();
  }

  afterEach(() => fixture?.destroy());

  it('đối chứng dương: tên đề, đồng hồ, 22 ô số câu, câu 1', () => {
    setup();
    // Thanh làm bài ở HEADER, thân màn không còn thẻ thứ hai
    expect(headerEl().querySelector('app-player-header')?.textContent).toContain('THPT');
    expect(el.querySelector('app-player-header')).toBeNull();
    expect(cmp.clock()).toMatch(/^\d{2}:\d{2}:\d{2}$/);
    expect(cmp.questions()).toHaveLength(22);
    expect(el.textContent).toContain('Câu: 1');
  });

  it('vừa bắt đầu thì nút Nộp khoá, có lý do 2/3 thời gian', () => {
    setup();
    expect(cmp.submitHint()).toContain('2/3 thời gian');
    const submit = [...headerEl().querySelectorAll('app-player-header button')].find((b) =>
      b.textContent?.includes('Nộp bài'),
    ) as HTMLButtonElement;
    expect(submit.disabled).toBe(true);
  });

  it('header: tiến trình "Đã làm X/Y câu" tăng khi trả lời; ← Thoát về danh sách đề', () => {
    setup();
    expect(headerEl().textContent).toContain('Đã làm 0/22 câu');
    cmp.choose('1');
    fixture.detectChanges();
    expect(headerEl().textContent).toContain('Đã làm 1/22 câu');

    const exit = headerEl().querySelector(
      'button[aria-label="Thoát bài làm"]',
    ) as HTMLButtonElement;
    exit.click();
    expect(router.navigate).toHaveBeenCalledWith(['/onluyenv4/self-study/tests']);
  });

  it('rời màn thì gỡ thanh làm bài khỏi header', () => {
    setup();
    expect(TestBed.inject(HeaderSlotStore).content()).not.toBeNull();
    fixture.destroy();
    expect(TestBed.inject(HeaderSlotStore).content()).toBeNull();
  });

  it('chọn đáp án thì lưu ngay và ô số câu thành đã làm', () => {
    setup();
    cmp.choose('1');
    expect(cmp.selectedId()).toBe('1');
    expect(cmp.questions()[0].status).toBe(StepStatus.Doing);
    const store = TestBed.inject(TestSessionStore);
    expect(store.question(TEST_ID, cmp.question()!.stepId).userOptionId).toEqual(['1']);
  });

  it('Câu tiếp mở câu 2, Câu trước quay lại câu 1 còn nguyên đáp án', () => {
    setup();
    cmp.choose('3');
    cmp.goBy(1);
    expect(cmp.question()?.stepIndex).toBe(1);
    cmp.goBy(-1);
    expect(cmp.selectedId()).toBe('3');
  });

  it('đánh dấu rồi bỏ đánh dấu', () => {
    setup();
    cmp.toggleFlag();
    expect(cmp.flagged()).toBe(true);
    cmp.toggleFlag();
    expect(cmp.flagged()).toBe(false);
  });

  it('đã qua 2/3 thời gian: nộp → hỏi xác nhận → sang màn kết quả', async () => {
    setup(OldStartStore);
    expect(cmp.submitHint()).toBe('');
    const done = cmp.submit();
    TestBed.inject(DialogService).accept();
    await done;
    expect(router.navigate).toHaveBeenCalledWith(RESULT);
  });

  it('huỷ ở hộp xác nhận thì không nộp', async () => {
    setup(OldStartStore);
    const done = cmp.submit();
    TestBed.inject(DialogService).dismiss();
    await done;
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
