import { describe, expect, it } from 'vitest';
import {
  clockOffset,
  formatClock,
  formatMinutesSeconds,
  formatWait,
  remainingSeconds,
  secondsUntilSubmit,
  serverNow,
} from './countdown';

describe('countdown', () => {
  it('định dạng giờ:phút:giây, có số 0 đứng đầu', () => {
    expect(formatClock(5397)).toBe('01:29:57');
    expect(formatClock(59)).toBe('00:00:59');
    expect(formatClock(0)).toBe('00:00:00');
  });

  it('số âm hiện 00:00:00, không hiện dấu trừ', () => {
    expect(formatClock(-5)).toBe('00:00:00');
  });

  it('còn 0,4 giây vẫn tính là 1 giây — không báo hết giờ sớm', () => {
    expect(remainingSeconds(100, 99.6)).toBe(1);
    expect(remainingSeconds(100, 100)).toBe(0);
    expect(remainingSeconds(100, 130)).toBe(0);
  });

  it('đồng hồ máy chạy sai vẫn đếm theo giờ máy chủ', () => {
    // Máy học sinh chậm 10 phút so với máy chủ.
    const localMs = 1_000_000_000;
    const server = localMs / 1000 + 600;
    const offset = clockOffset(server, localMs);
    expect(serverNow(offset, localMs + 5000)).toBeCloseTo(server + 5, 5);
  });

  it('luật 2/3: đề 90 phút mở nộp sau đúng 60 phút', () => {
    const start = 1000;
    expect(secondsUntilSubmit(start, 90, start)).toBe(3600);
    expect(secondsUntilSubmit(start, 90, start + 3599)).toBe(1);
    expect(secondsUntilSubmit(start, 90, start + 3600)).toBe(0);
  });

  it('chữ chờ nộp gọn theo phút/giây', () => {
    expect(formatWait(45)).toBe('45 giây');
    expect(formatWait(120)).toBe('2 phút');
    expect(formatWait(125)).toBe('2 phút 5 giây');
  });

  it('phút:giây cho toast nộp sớm — mm:ss, có số 0 đứng đầu', () => {
    expect(formatMinutesSeconds(1261)).toBe('21:01');
    expect(formatMinutesSeconds(125)).toBe('02:05');
    expect(formatMinutesSeconds(0)).toBe('00:00');
    expect(formatMinutesSeconds(-5)).toBe('00:00');
  });
});
