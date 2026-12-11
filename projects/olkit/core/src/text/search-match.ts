import { stripDiacritics } from './strip-diacritics';

/** (option, query) → keep? `query` is the trimmed raw text the user typed. */
export type OlSearchFn<T = any> = (option: T, query: string) => boolean;

const WORD_SEPARATOR = /[^\p{L}\p{N}]+/u;

function words(text: string): string[] {
  return text.split(WORD_SEPARATOR).filter(Boolean);
}

/**
 * So khớp ô tìm kiếm với nhãn, không phân biệt dấu/hoa thường.
 *
 * `includes` thuần là chưa đủ với tên lớp thực tế: `10 LÝ - HÓA` có dấu `-`
 * giữa các từ nên gõ `10 ly hoa` không phải chuỗi con; `12 SONG NGỮ` thường
 * được gõ tắt theo chữ cái đầu là `12 sn`. Vì vậy, khi `includes` trượt, tách
 * cả hai vế thành từ (bỏ mọi ký tự không phải chữ/số) và khớp khi MỌI từ của
 * query (không cần đúng thứ tự) hoặc là tiền tố của một từ trong nhãn, hoặc
 * (từ 2 ký tự) là chữ cái đầu của một dãy từ liền nhau (`sn` → `song ngu`).
 *
 * `includes` vẫn được thử trước nên kết quả chỉ RỘNG thêm so với trước
 * (`a2` vẫn ra `10A2` dù không phải tiền tố của từ nào).
 */
export function matchesSearch(text: string, query: string): boolean {
  const q = stripDiacritics(query.trim());
  if (!q) return true;

  const t = stripDiacritics(text ?? '');
  if (t.includes(q)) return true;

  const queryWords = words(q);
  if (!queryWords.length) return false;

  const textWords = words(t);
  const initials = textWords.map((w) => w[0]).join('');

  // Ghép chữ cái đầu thành một chuỗi: `initials.includes(w)` tương đương
  // "w là chữ cái đầu của một dãy từ liền nhau".
  return queryWords.every(
    (w) => textWords.some((tw) => tw.startsWith(w)) || (w.length >= 2 && initials.includes(w)),
  );
}
