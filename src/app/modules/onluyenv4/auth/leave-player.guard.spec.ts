import { TestBed } from '@angular/core/testing';
import type { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { leavePlayerGuard, type CanLeave } from './leave-player.guard';

/**
 * Guard rời màn làm bài — chỉ chuyển câu trả lời của màn, không tự quyết.
 *
 * Lệch là một trong hai: rời trang khi chưa nộp mà không hỏi (mất bài), hoặc
 * nộp rồi vẫn bị hỏi (kẹt trong màn).
 */
describe('leavePlayerGuard', () => {
  const run = (component: CanLeave) =>
    TestBed.runInInjectionContext(() =>
      leavePlayerGuard(
        component,
        {} as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
        {} as RouterStateSnapshot,
      ),
    );

  it('đối chứng dương: màn cho đi thì guard cho đi', async () => {
    expect(await run({ canLeave: () => true })).toBe(true);
  });

  it('màn chặn thì guard chặn', async () => {
    expect(await run({ canLeave: () => false })).toBe(false);
  });

  it('đợi câu trả lời bất đồng bộ của hộp xác nhận', async () => {
    expect(await run({ canLeave: () => Promise.resolve(false) })).toBe(false);
    expect(await run({ canLeave: () => Promise.resolve(true) })).toBe(true);
  });
});
