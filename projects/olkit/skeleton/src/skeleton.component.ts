import { Component, ChangeDetectionStrategy, input, computed } from '@angular/core';
import { NgStyle } from '@angular/common';

/**
 * OlSkeleton - Loading placeholder component
 *
 * Hiển thị skeleton loader cho content đang tải với nhiều variants và animations
 *
 * @example
 * // Text skeleton
 * <ol-skeleton type="text" />
 *
 * // Avatar skeleton
 * <ol-skeleton type="avatar" rounded="full" />
 *
 * // Card skeleton
 * <ol-skeleton type="card" height="200px" />
 *
 * // Multiple text lines
 * @for (i of [1,2,3,4]; track i) {
 *   <ol-skeleton type="text" [width]="i === 4 ? '60%' : '100%'" />
 * }
 */
export type OlSkeletonType = 'text' | 'avatar' | 'card' | 'button' | 'image' | 'custom';
export type OlSkeletonRounded = 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
export type OlSkeletonAnimation = 'pulse' | 'wave' | 'none';
export type OlSkeletonAspectRatio = '16/9' | '4/3';

@Component({
  selector: 'ol-skeleton',
  standalone: true,
  imports: [NgStyle],
  template: `
    <div
      [class]="skeletonClasses()"
      [ngStyle]="skeletonStyles()"
      role="status"
      aria-busy="true"
      aria-label="Đang tải nội dung"
    >
      <span class="sr-only">Đang tải...</span>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlSkeleton {
  /**
   * Loại skeleton
   * - text: Thanh ngang cho text line
   * - avatar: Hình tròn cho avatar
   * - card: Khối chữ nhật cho card
   * - button: Nhỏ hơn cho button
   * - image: Tỷ lệ 16:9 hoặc 4:3
   * - custom: Tùy chỉnh width/height
   */
  readonly type = input<OlSkeletonType>('text');

  /**
   * Chiều rộng của skeleton
   * Mặc định: 100% (hoặc theo preset của type)
   */
  readonly width = input<string>();

  /**
   * Chiều cao của skeleton
   * Mặc định: theo preset của type
   */
  readonly height = input<string>();

  /**
   * Bo tròn góc
   * - none: rounded-none
   * - sm: rounded-sm
   * - md: rounded-md (default)
   * - lg: rounded-lg
   * - xl: rounded-xl
   * - full: rounded-full (cho avatar)
   */
  readonly rounded = input<OlSkeletonRounded>('md');

  /**
   * Loại animation
   * - pulse: Nhấp nháy opacity (default)
   * - wave: Gradient di chuyển ngang
   * - none: Static không animation
   */
  readonly animation = input<OlSkeletonAnimation>('pulse');

  /**
   * Aspect ratio cho image type
   * - 16/9: Landscape (default)
   * - 4/3: Standard
   */
  readonly aspectRatio = input<OlSkeletonAspectRatio>('16/9');

  /**
   * Computed classes cho skeleton
   */
  skeletonClasses = computed(() => {
    const classes: string[] = ['bg-neutral-quaternary', 'inline-block'];

    // Animation classes
    const animationType = this.animation();
    if (animationType === 'pulse') {
      classes.push('animate-pulse');
    } else if (animationType === 'wave') {
      classes.push(
        'relative',
        'overflow-hidden',
        'before:absolute',
        'before:inset-0',
        'before:bg-gradient-to-r',
        'before:from-transparent',
        'before:via-white/30',
        'before:to-transparent',
        'before:animate-wave',
      );
    }

    // Rounded classes
    const roundedValue = this.getRoundedClass();
    if (roundedValue) {
      classes.push(roundedValue);
    }

    return classes.join(' ');
  });

  /**
   * Computed styles cho skeleton
   */
  skeletonStyles = computed(() => {
    const type = this.type();
    const customWidth = this.width();
    const customHeight = this.height();
    const styles: Record<string, string> = {};

    // Preset dimensions based on type
    switch (type) {
      case 'text':
        styles['width'] = customWidth || '100%';
        styles['height'] = customHeight || '1rem';
        break;

      case 'avatar':
        const avatarSize = customWidth || customHeight || '40px';
        styles['width'] = avatarSize;
        styles['height'] = avatarSize;
        break;

      case 'card':
        styles['width'] = customWidth || '100%';
        styles['height'] = customHeight || '200px';
        break;

      case 'button':
        styles['width'] = customWidth || '80px';
        styles['height'] = customHeight || '36px';
        break;

      case 'image':
        styles['width'] = customWidth || '100%';
        if (customHeight) {
          styles['height'] = customHeight;
        } else {
          // Use aspect ratio
          const ratio = this.aspectRatio();
          styles['aspect-ratio'] = ratio === '16/9' ? '16 / 9' : '4 / 3';
        }
        break;

      case 'custom':
        if (customWidth) styles['width'] = customWidth;
        if (customHeight) styles['height'] = customHeight;
        break;
    }

    return styles;
  });

  /**
   * Get rounded class based on type and input
   */
  private getRoundedClass(): string {
    const type = this.type();
    const rounded = this.rounded();

    // Avatar always uses full rounded
    if (type === 'avatar') {
      return 'rounded-full';
    }

    // Map rounded values to Tailwind classes
    switch (rounded) {
      case 'none':
        return 'rounded-none';
      case 'sm':
        return 'rounded-sm';
      case 'md':
        return 'rounded-md';
      case 'lg':
        return 'rounded-lg';
      case 'xl':
        return 'rounded-md';
      case 'full':
        return 'rounded-full';
      default:
        return 'rounded-md';
    }
  }
}
