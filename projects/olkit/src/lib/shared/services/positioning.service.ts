import { Injectable } from '@angular/core';
import {
  computePosition,
  autoUpdate,
  flip,
  shift,
  offset,
  arrow,
  type ComputePositionConfig,
  type ComputePositionReturn,
  type Placement,
  type Middleware,
  type MiddlewareState,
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
@Injectable({
  providedIn: 'root',
})
export class PositioningService {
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
    options: PositioningOptions = {}
  ): Promise<PositionedCoordinates> {
    const {
      placement = 'bottom',
      offset: offsetValue = 8,
      flip: enableFlip = true,
      shift: enableShift = true,
      arrow: arrowElement,
      middleware: customMiddleware,
    } = options;

    // Build middleware array
    const middlewares: Middleware[] = [];

    // Offset middleware
    middlewares.push(offset(offsetValue));

    // Flip middleware - đảo vị trí khi không đủ space
    if (enableFlip) {
      middlewares.push(flip());
    }

    // Shift middleware - dịch chuyển để vừa viewport
    if (enableShift) {
      middlewares.push(
        shift({
          padding: 8,
        })
      );
    }

    // Arrow middleware
    if (arrowElement) {
      middlewares.push(
        arrow({
          element: arrowElement,
          padding: 8,
        })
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

    const result: ComputePositionReturn = await computePosition(
      reference,
      floating,
      config
    );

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
    options: PositioningOptions = {}
  ): () => void {
    return autoUpdate(reference, floating, async () => {
      const coordinates = await this.computePosition(
        reference,
        floating,
        options
      );
      updateCallback(coordinates);
    });
  }

  /**
   * Apply positioned coordinates trực tiếp vào floating element
   * @param floating Floating element
   * @param coordinates Positioned coordinates
   */
  public applyPosition(
    floating: HTMLElement,
    coordinates: PositionedCoordinates
  ): void {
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
    placement: Placement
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
    options: PositioningOptions = {}
  ): Promise<PositionedCoordinates> {
    const coordinates = await this.computePosition(reference, floating, options);
    this.applyPosition(floating, coordinates);

    // Apply arrow position nếu có
    if (options.arrow && coordinates.middlewareData['arrow']) {
      this.applyArrowPosition(
        options.arrow,
        coordinates.middlewareData,
        coordinates.placement
      );
    }

    return coordinates;
  }
}
