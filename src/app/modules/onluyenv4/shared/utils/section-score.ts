import type { TestResult, TestSection } from '../models/test.types';

/**
 * Điểm theo phần trên thang 10 (user chốt 2026-12-04, thay "24/44" điểm thô):
 * mỗi phần có trọng số thang 10 trong data (vd Phần 1 = 6, Phần 2 = 4, tổng 10);
 * điểm phần = (điểm thô đạt / điểm thô tối đa phần) × trọng số; tổng điểm bài
 * = tổng điểm các phần (không dùng earnedRaw/totalRaw × 10 nữa).
 */

/** Tổng điểm thang 10 của cả bài — bằng tổng trọng số các phần. */
export const TOTAL_SCORE = 10;

/**
 * Trọng số thang 10 của một phần: lấy từ data; phần không có trọng số thì
 * fallback = tỉ lệ điểm thô của phần trên tổng 10 (giữ hành vi cũ: tổng các
 * phần lúc đó vẫn đúng bằng earnedRaw/totalRaw × 10).
 */
export function sectionWeight(
  section: TestSection,
  sectionRawTotal: number,
  totalRaw: number,
): number {
  if (typeof section.weight === 'number') return section.weight;
  return totalRaw > 0 ? (sectionRawTotal / totalRaw) * TOTAL_SCORE : 0;
}

/** Điểm phần trên thang 10: (điểm thô đạt / điểm thô tối đa phần) × trọng số. */
export function sectionEarned10(
  earnedRaw: number,
  sectionRawTotal: number,
  weight: number,
): number {
  return sectionRawTotal > 0 ? (earnedRaw / sectionRawTotal) * weight : 0;
}

/** Điểm từng phần trên thang 10 của một kết quả — dùng chung cho SC05 + SC06. */
export function sectionScores(result: TestResult): {
  id: string;
  weight: number;
  earned10: number;
}[] {
  return result.sections.map((section) => {
    const items = result.questions.filter((q) => q.sectionId === section.id);
    const earnedRaw = items.reduce((sum, q) => sum + (q.earnedPoints ?? 0), 0);
    const rawTotal = items.reduce((sum, q) => sum + q.points, 0);
    const weight = sectionWeight(section, rawTotal, result.totalPoints);
    return { id: section.id, weight, earned10: sectionEarned10(earnedRaw, rawTotal, weight) };
  });
}

/** Tổng điểm thang 10 = tổng điểm các phần (không dùng earnedRaw/totalRaw × 10 nữa). */
export function totalScore10(result: TestResult): number {
  return sectionScores(result).reduce((sum, s) => sum + s.earned10, 0);
}
