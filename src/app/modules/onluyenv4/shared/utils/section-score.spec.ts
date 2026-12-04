import { describe, expect, it } from 'vitest';
import type { TestResult } from '../models/test.types';
import {
  sectionEarned10,
  sectionScores,
  sectionWeight,
  totalScore10,
} from './section-score';

const q = (sectionId: string, points: number, earnedPoints: number) =>
  ({ sectionId, points, earnedPoints }) as never;

/**
 * Đề mẫu TOANTHPT-1 (trọng số 6/4): Phần 1 = 22 MCQ × 2 điểm = 44, đúng 12
 * → 24 điểm thô; Phần 2 = 2 TF × 2 điểm = 4, 1 câu đúng 2/4 ý → 1 điểm thô.
 */
function weightedResult(): TestResult {
  const questions = [
    ...Array.from({ length: 12 }, () => q('s1', 2, 2)),
    ...Array.from({ length: 10 }, () => q('s1', 2, 0)),
    q('s2', 2, 1),
    q('s2', 2, 0),
  ];
  return {
    sections: [
      { id: 's1', name: 'Phần 1', weight: 6 },
      { id: 's2', name: 'Phần 2', weight: 4 },
    ],
    questions,
    totalPoints: 48,
  } as unknown as TestResult;
}

describe('section-score (thang 10 có trọng số, user chốt 2026-12-04)', () => {
  it('trọng số lấy từ data; không có trọng số thì fallback tỉ lệ điểm thô', () => {
    expect(sectionWeight({ id: 's1', name: 'Phần 1', weight: 6 }, 44, 48)).toBe(6);
    expect(sectionWeight({ id: 's2', name: 'Phần 2', weight: 4 }, 4, 48)).toBe(4);
    // Không trọng số: Phần 1 = 44/48 × 10, Phần 2 = 4/48 × 10 (giữ hành vi cũ).
    expect(sectionWeight({ id: 's1', name: 'Phần 1' }, 44, 48)).toBeCloseTo(9.17, 2);
    expect(sectionWeight({ id: 's2', name: 'Phần 2' }, 4, 48)).toBeCloseTo(0.83, 2);
  });

  it('điểm phần = (điểm thô đạt / điểm thô tối đa phần) × trọng số', () => {
    expect(sectionEarned10(24, 44, 6)).toBeCloseTo(3.27, 2);
    expect(sectionEarned10(1, 4, 4)).toBe(1);
    expect(sectionEarned10(0.5, 2, 2)).toBe(0.5);
    expect(sectionEarned10(0, 44, 6)).toBe(0);
    expect(sectionEarned10(2, 0, 6)).toBe(0);
  });

  it('sectionScores: case chuẩn 12 MCQ đúng + TF đúng 2/4 ý → 3,27/6 và 1/4', () => {
    const scores = sectionScores(weightedResult());
    expect(scores).toHaveLength(2);
    expect(scores[0].weight).toBe(6);
    expect(scores[0].earned10).toBeCloseTo(3.27, 2);
    expect(scores[1].weight).toBe(4);
    expect(scores[1].earned10).toBe(1);
  });

  it('totalScore10 = tổng điểm các phần: 3,27 + 1 = 4,27 (không phải 5,21 cũ)', () => {
    expect(totalScore10(weightedResult())).toBeCloseTo(4.27, 2);
  });
});
