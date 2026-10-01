import { Injectable, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { map, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StepStatus } from '../../../../data/api.types';
import { DialogService } from '../../../../common/services/dialog.service';
import { resetTestSessions } from '../../../../data/tu-hoc/test-session.data';
import { resetTestStatuses } from '../../../../data/tu-hoc/tests.data';
import { TestPlayerService } from '../services/test-player.service';
import { TestPlayerComponent } from './test-player.component';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const TEST_ID = 'TOANTHPT-1';

/** Đề bắt đầu từ 2 giờ trước — đã qua 2/3 thời gian, nộp được. */
@Injectable()
class OldStartService extends TestPlayerService {
  override start(testId: string) {
    return super.start(testId).pipe(map((info) => ({ ...info, startTime: info.startTime - 7200 })));
  }
}

/** Câu trả về đã hết giờ — đồng hồ 00:00:00. */
@Injectable()
class TimeUpService extends TestPlayerService {
  override getQuestion(testId: string, stepId: string) {
    return super
      .getQuestion(testId, stepId)
      .pipe(map((q) => ({ ...q, endTimeByTest: q.serverTime })));
  }
}

/** Gửi đáp án luôn lỗi. */
@Injectable()
class FailingAnswerService extends TestPlayerService {
  override answer() {
    return throwError(() => new Error('mạng'));
  }
}

describe('TestPlayerComponent', { timeout: 20_000 }, () => {
  let fixture: ComponentFixture<TestPlayerComponent>;
  let el: HTMLElement;
  let cmp: TestPlayerComponent;
  let router: Router;

  function setup(service: typeof TestPlayerService = TestPlayerService) {
    resetTestStatuses();
    resetTestSessions();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [TestPlayerComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: TestPlayerService, useClass: service },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ testId: TEST_ID }) } },
        },
      ],
    });
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(TestPlayerComponent);
    el = fixture.nativeElement;
    cmp = fixture.componentInstance;
  }

  /** start (600ms) → câu hỏi (600ms). */
  const settle = async (ms = 1400) => {
    fixture.detectChanges();
    await wait(ms);
    fixture.detectChanges();
  };

  afterEach(() => fixture?.destroy());

  describe('mặc định', () => {
    beforeEach(() => setup());

    it('đối chứng dương: tên đề, đồng hồ, 22 ô số câu, câu 1', async () => {
      await settle();
      expect(el.querySelector('app-player-header')?.textContent).toContain('THPT');
      expect(cmp.clock()).toMatch(/^\d{2}:\d{2}:\d{2}$/);
      expect(cmp.questions()).toHaveLength(22);
      expect(el.textContent).toContain('Câu: 1');
    });

    it('vừa bắt đầu thì nút Nộp khoá, có lý do 2/3 thời gian', async () => {
      await settle();
      expect(cmp.submitHint()).toContain('2/3 thời gian');
      const submit = [...el.querySelectorAll('app-player-header button')].find((b) =>
        b.textContent?.includes('Nộp bài'),
      ) as HTMLButtonElement;
      expect(submit.disabled).toBe(true);
    });

    it('chọn đáp án thì ô số câu thành đã làm và báo đã lưu', async () => {
      await settle();
      cmp.choose('1');
      expect(cmp.selectedId()).toBe('1');
      expect(cmp.questions()[0].status).toBe(StepStatus.Doing);
      await settle(700);
      expect(cmp.saveState()).toBe('saved');
    });

    it('Câu tiếp mở câu 2', async () => {
      await settle();
      cmp.goBy(1);
      await settle(700);
      expect(cmp.question()?.stepIndex).toBe(1);
    });

    it('đánh dấu rồi bỏ đánh dấu', async () => {
      await settle();
      cmp.toggleFlag();
      await settle(700);
      expect(cmp.flagged()).toBe(true);
      cmp.toggleFlag();
      await settle(700);
      expect(cmp.flagged()).toBe(false);
    });
  });

  it('đã qua 2/3 thời gian: nộp → hỏi xác nhận → sang màn kết quả', async () => {
    setup(OldStartService);
    await settle();
    expect(cmp.submitHint()).toBe('');
    const done = cmp.submit();
    TestBed.inject(DialogService).accept();
    await done;
    await wait(700);
    expect(router.navigate).toHaveBeenCalledWith([
      '/onluyenv4/self-study/tests',
      TEST_ID,
      'result',
    ]);
  });

  it('huỷ ở hộp xác nhận thì không nộp', async () => {
    setup(OldStartService);
    await settle();
    const done = cmp.submit();
    TestBed.inject(DialogService).dismiss();
    await done;
    await wait(700);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('hết giờ thì tự nộp, không hỏi', async () => {
    setup(TimeUpService);
    const confirm = vi.spyOn(TestBed.inject(DialogService), 'confirm');
    await settle();
    await settle(900);
    expect(confirm).not.toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith([
      '/onluyenv4/self-study/tests',
      TEST_ID,
      'result',
    ]);
  });

  it('gửi đáp án lỗi thì hoàn về lựa chọn cũ, không giả vờ đã lưu', async () => {
    setup(FailingAnswerService);
    await settle();
    cmp.choose('2');
    await settle(50);
    expect(cmp.selectedId()).toBe('');
    expect(cmp.saveState()).toBe('error');
  });
});
