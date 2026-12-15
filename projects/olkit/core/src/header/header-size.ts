/**
 * Cỡ phần đầu dùng chung cho `ol-modal-header` và `ol-drawer-header`.
 *
 * Hai header theo CÙNG một thang (thang của Figma `ol-modal-header`) để không
 * trôi lệch nhau. `base` là cỡ mặc định của Figma: khung icon 48px, tiêu đề
 * `text-xl`.
 */
export type OlHeaderSize = 'sm' | 'base' | 'lg';

export interface OlHeaderSizeClasses {
  /** Giá trị `size` truyền cho `ol-icon-shape`. */
  readonly iconShape: 'base' | 'lg' | 'xl';
  readonly heading: string;
  readonly description: string;
  readonly closeButton: string;
  /** Giá trị `size` truyền cho `ol-icon` trong nút đóng. */
  readonly closeIcon: 'xs' | 'sm';
}

// Chuỗi class viết nguyên văn, không ghép: Tailwind chỉ quét được chuỗi đầy đủ.
export const OL_HEADER_SIZE_CLASSES: Readonly<Record<OlHeaderSize, OlHeaderSizeClasses>> = {
  sm: {
    iconShape: 'base',
    heading: 'text-lg',
    description: 'text-sm',
    closeButton: 'h-8 w-8',
    closeIcon: 'xs',
  },
  base: {
    iconShape: 'lg',
    heading: 'text-xl',
    description: 'text-sm',
    closeButton: 'h-9 w-9',
    closeIcon: 'sm',
  },
  lg: {
    iconShape: 'xl',
    heading: 'text-2xl',
    description: 'text-base',
    closeButton: 'h-10 w-10',
    closeIcon: 'sm',
  },
};
