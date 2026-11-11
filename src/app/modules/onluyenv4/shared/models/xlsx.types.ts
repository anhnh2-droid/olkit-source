/** Kiểu dữ liệu của bộ ghi `.xlsx` tối giản (`shared/utils/xlsx.ts`). */

export type XlsxCell = string | number | null;

export interface XlsxRow {
  cells: XlsxCell[];
  /** In đậm cả dòng (tiêu đề, dòng tổng). */
  bold?: boolean;
}

export interface XlsxSheet {
  name: string;
  rows: XlsxRow[];
  /** Độ rộng cột theo ký tự, theo thứ tự cột. */
  columnWidths?: number[];
}
