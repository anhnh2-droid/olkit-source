import { Injectable, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StepStatus } from '../../../../common/models/test.types';
import { DialogService } from '../../../../common/services/dialog.service';
import { TestSessionStore } from '../../../../common/services/test-session.store';
import { TestPlayerComponent } from './test-player.component';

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

describe('TestPlayerComponent', { timeout: 20_000 }, () => {
  let fixture: ComponentFixture<TestPlayerComponent>;
  let el: HTMLElement;
  let cmp: TestPlayerComponent;
  let router: Router;

  function setup(store: typeof TestSessionStore = TestSessionStore, testId = TEST_ID) {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [TestPlayerComponent],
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
    fixture = TestBed.createComponent(TestPlayerComponent);
    el = fixture.nativeElement;
    cmp = fixture.componentInstance;
    fixture.detectChanges();
  }

  afterEach(() => fixture?.destroy());

  it('đối chứng dương: tên đề, đồng hồ, 22 ô số câu, câu 1', () => {
    setup();
    expect(el.querySelector('app-player-header')?.textContent).toContain('THPT');
    expect(cmp.clock()).toMatch(/^\d{2}:\d{2}:\d{2}$/);
    expect(cmp.questions()).toHaveLength(22);
    expect(el.textContent).toContain('Câu: 1');
  });

  it('vừa bắt đầu thì nút Nộp khoá, có lý do 2/3 thời gian', () => {
    setup();
    expect(cmp.submitHint()).toContain('2/3 thời gian');
    const submit = [...el.querySelectorAll('app-player-header button')].find((b) =>
      b.textContent?.includes('Nộp bài'),
    ) as HTMLButtonElement;
    expect(submit.disabled).toBe(true);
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
