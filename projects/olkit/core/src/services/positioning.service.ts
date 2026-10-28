import { Service } from '@angular/core';
import {
  computePosition,
  autoUpdate,
  flip,
  shift,
  offset,
  arrow,
  size,
  type ComputePositionConfig,
  type ComputePositionReturn,
  type Placement,
  type Middleware,
} from '@floating-ui/dom';

/**
 * Options cho positioning computation
 */
export interface PositioningOptions {
  placement?: Placement;
  offset?: number;
  flip?: boolean;
  shift?: boolean;
  arrow?: HTMLElement;
  middleware?: Middleware[];
  /**
   * Giới hạn kích thước floating element theo chỗ trống còn lại.
   *
   * Cần cho popup CAO (lịch, danh sách dài): `flip` chỉ lật sang phía đối diện
   * khi phía đó rộng hơn, nhưng nếu CẢ HAI phía đều không đủ thì popup vẫn tràn
   * khỏi màn. `size` cho nó một trần thật để cuộn bên trong.
   */
  size?: {
    /** Chiều cao tối thiểu, dưới mức này thì `flip` mới đổi phía. */
    minHeight?: number;
    /** Chừa mép màn. */
    padding?: number;
    /** Gọi khi có kích thước khả dụng mới. */
    apply?: (args: { availableHeight: number; availableWidth: number }) => void;
  };
}

/**
 * Return type cho positioned coordinates
 */
export interface PositionedCoordinates {
  x: number;
  y: number;
  placement: Placement;
  middlewareData: Record<string, any>;
  strategy: 'absolute' | 'fixed';
}

/**
 * Positioning Service
 * Injectable wrapper cho @floating-ui/dom
 * Cung cấp positioning logic cho Popover, Tooltip, Dropdown, etc.
 */
@Service()
export class OlPositioningService {
  /**
   * Compute position cho floating element
   * @param reference Reference element (anchor)
   * @param floating Floating element (popup)
   * @param options Positioning options
   * @returns Promise với positioned coordinates
   */
  public async computePosition(
    reference: HTMLElement,
    floating: HTMLElement,
    options: PositioningOptions = {},
  ): Promise<PositionedCoordinates> {
    const {
      placement = 'bottom',
      offset: offsetValue = 8,
      flip: enableFlip = true,
      shift: enableShift = true,
      arrow: arrowElement,
      middleware: customMiddleware,
      size: sizeOptions,
    } = options;

    // Build middleware array
    const middlewares: Middleware[] = [];

    // Offset middleware
    middlewares.push(offset(offsetValue));

    // Flip middleware - đảo vị trí khi không đủ space
    if (enableFlip) {
      /**
       * `padding` + `minHeight`: không có chúng thì `flip` coi "còn 1px" cũng
       * là đủ chỗ và KHÔNG lật, nên popup cao vẫn bị cắt cụt ở đáy màn. Đặt
       * ngưỡng để nó lật khi chỗ dưới hẹp hơn mức dùng được.
       */
      middlewares.push(
        flip({
          padding: sizeOptions?.padding ?? 8,
          fallbackStrategy: 'bestFit',
        }),
      );
    }

    // Shift middleware - dịch chuyển để vừa viewport
    if (enableShift) {
      middlewares.push(
        shift({
          padding: 8,
        }),
      );
    }

    // Arrow middleware
    if (arrowElement) {
      middlewares.push(
        arrow({
          element: arrowElement,
          padding: 8,
        }),
      );
    }

    // Size middleware - trần kích thước theo chỗ trống THẬT.
    // Đặt SAU flip/shift để đo trên vị trí đã chốt, không phải vị trí ban đầu.
    if (sizeOptions) {
      middlewares.push(
        size({
          padding: sizeOptions.padding ?? 8,
          apply({ availableHeight, availableWidth }) {
            sizeOptions.apply?.({ availableHeight, availableWidth });
          },
        }),
      );
    }

    // Custom middleware
    if (customMiddleware && customMiddleware.length > 0) {
      middlewares.push(...customMiddleware);
    }

    const config: ComputePositionConfig = {
      placement,
      middleware: middlewares,
      strategy: 'absolute',
    };

    const result: ComputePositionReturn = await computePosition(reference, floating, config);

    return {
      x: result.x,
      y: result.y,
      placement: result.placement,
      middlewareData: result.middlewareData,
      strategy: result.strategy,
    };
  }

  /**
   * Setup auto update cho floating element
   * Tự động recompute position khi reference/floating thay đổi
   * @param reference Reference element
   * @param floating Floating element
   * @param updateCallback Callback được gọi với coordinates mới
   * @param options Positioning options
   * @returns Cleanup function
   */
  public autoUpdate(
    reference: HTMLElement,
    floating: HTMLElement,
    updateCallback: (coordinates: PositionedCoordinates) => void,
    options: PositioningOptions = {},
  ): () => void {
    return autoUpdate(reference, floating, async () => {
      const coordinates = await this.computePosition(reference, floating, options);
      updateCallback(coordinates);
    });
  }

  /**
   * Apply positioned coordinates trực tiếp vào floating element
   * @param floating Floating element
   * @param coordinates Positioned coordinates
   */
  public applyPosition(floating: HTMLElement, coordinates: PositionedCoordinates): void {
    Object.assign(floating.style, {
      position: coordinates.strategy,
      left: `${coordinates.x}px`,
      top: `${coordinates.y}px`,
    });
  }

  /**
   * Apply arrow position từ middleware data
   * @param arrowElement Arrow element
   * @param middlewareData Middleware data từ computePosition
   * @param placement Current placement
   */
  public applyArrowPosition(
    arrowElement: HTMLElement,
    middlewareData: Record<string, any>,
    placement: Placement,
  ): void {
    if (!middlewareData['arrow']) return;

    const { x, y } = middlewareData['arrow'] as { x?: number; y?: number };

    // Reset all positions
    Object.assign(arrowElement.style, {
      left: '',
      top: '',
      right: '',
      bottom: '',
    });

    // Apply position based on placement
    const staticSide = this.getStaticSide(placement);

    if (x != null) {
      arrowElement.style.left = `${x}px`;
    }

    if (y != null) {
      arrowElement.style.top = `${y}px`;
    }

    arrowElement.style.setProperty(staticSide, '-4px');
    // Hướng THẬT sau flip — để mũi tên có viền chỉ vẽ hai cạnh quay ra ngoài
    // (xem ARROW_OUTER_EDGES trong tooltip.component.ts).
    arrowElement.dataset['side'] = placement.split('-')[0];
  }

  /**
   * Get opposite side của placement
   */
  private getStaticSide(placement: Placement): string {
    const side = placement.split('-')[0];
    const staticSides: Record<string, string> = {
      top: 'bottom',
      right: 'left',
      bottom: 'top',
      left: 'right',
    };
    return staticSides[side] || 'bottom';
  }

  /**
   * Helper: Compute và apply position trong một lần
   * @param reference Reference element
   * @param floating Floating element
   * @param options Positioning options
   */
  public async computeAndApply(
    reference: HTMLElement,
    floating: HTMLElement,
    options: PositioningOptions = {},
  ): Promise<PositionedCoordinates> {
    const coordinates = await this.computePosition(reference, floating, options);
    this.applyPosition(floating, coordinates);

    // Apply arrow position nếu có
    if (options.arrow && coordinates.middlewareData['arrow']) {
      this.applyArrowPosition(options.arrow, coordinates.middlewareData, coordinates.placement);
    }

    return coordinates;
  }
}
