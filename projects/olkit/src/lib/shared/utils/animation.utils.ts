import {
  trigger,
  transition,
  style,
  animate,
  query,
  stagger,
  AnimationTriggerMetadata,
  AnimationStyleMetadata,
  AnimationAnimateMetadata,
} from '@angular/animations';

/**
 * Timing functions cho animations
 */
export const timingFunctions = {
  easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
  easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
  linear: 'linear',
  spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
} as const;

/**
 * Animation duration presets (ms)
 */
export const durations = {
  fast: 150,
  normal: 300,
  slow: 500,
} as const;

/**
 * Fade In Animation
 * @param duration Animation duration (ms)
 * @param timing Timing function
 */
export function fadeIn(
  duration: number = durations.normal,
  timing: string = timingFunctions.easeOut
): AnimationTriggerMetadata {
  return trigger('fadeIn', [
    transition(':enter', [
      style({ opacity: 0 }),
      animate(`${duration}ms ${timing}`, style({ opacity: 1 })),
    ]),
  ]);
}

/**
 * Fade Out Animation
 * @param duration Animation duration (ms)
 * @param timing Timing function
 */
export function fadeOut(
  duration: number = durations.normal,
  timing: string = timingFunctions.easeIn
): AnimationTriggerMetadata {
  return trigger('fadeOut', [
    transition(':leave', [
      animate(`${duration}ms ${timing}`, style({ opacity: 0 })),
    ]),
  ]);
}

/**
 * Slide In Up Animation (từ dưới lên)
 * @param duration Animation duration (ms)
 * @param distance Khoảng cách slide (px)
 */
export function slideInUp(
  duration: number = durations.normal,
  distance: number = 20
): AnimationTriggerMetadata {
  return trigger('slideInUp', [
    transition(':enter', [
      style({ opacity: 0, transform: `translateY(${distance}px)` }),
      animate(
        `${duration}ms ${timingFunctions.easeOut}`,
        style({ opacity: 1, transform: 'translateY(0)' })
      ),
    ]),
  ]);
}

/**
 * Slide In Down Animation (từ trên xuống)
 * @param duration Animation duration (ms)
 * @param distance Khoảng cách slide (px)
 */
export function slideInDown(
  duration: number = durations.normal,
  distance: number = 20
): AnimationTriggerMetadata {
  return trigger('slideInDown', [
    transition(':enter', [
      style({ opacity: 0, transform: `translateY(-${distance}px)` }),
      animate(
        `${duration}ms ${timingFunctions.easeOut}`,
        style({ opacity: 1, transform: 'translateY(0)' })
      ),
    ]),
  ]);
}

/**
 * Slide In Left Animation (từ phải sang trái)
 * @param duration Animation duration (ms)
 * @param distance Khoảng cách slide (px)
 */
export function slideInLeft(
  duration: number = durations.normal,
  distance: number = 20
): AnimationTriggerMetadata {
  return trigger('slideInLeft', [
    transition(':enter', [
      style({ opacity: 0, transform: `translateX(${distance}px)` }),
      animate(
        `${duration}ms ${timingFunctions.easeOut}`,
        style({ opacity: 1, transform: 'translateX(0)' })
      ),
    ]),
  ]);
}

/**
 * Slide In Right Animation (từ trái sang phải)
 * @param duration Animation duration (ms)
 * @param distance Khoảng cách slide (px)
 */
export function slideInRight(
  duration: number = durations.normal,
  distance: number = 20
): AnimationTriggerMetadata {
  return trigger('slideInRight', [
    transition(':enter', [
      style({ opacity: 0, transform: `translateX(-${distance}px)` }),
      animate(
        `${duration}ms ${timingFunctions.easeOut}`,
        style({ opacity: 1, transform: 'translateX(0)' })
      ),
    ]),
  ]);
}

/**
 * Scale In Animation (zoom in)
 * @param duration Animation duration (ms)
 * @param initialScale Scale ban đầu (0-1)
 */
export function scaleIn(
  duration: number = durations.normal,
  initialScale: number = 0.95
): AnimationTriggerMetadata {
  return trigger('scaleIn', [
    transition(':enter', [
      style({ opacity: 0, transform: `scale(${initialScale})` }),
      animate(
        `${duration}ms ${timingFunctions.easeOut}`,
        style({ opacity: 1, transform: 'scale(1)' })
      ),
    ]),
  ]);
}

/**
 * Scale Out Animation (zoom out)
 * @param duration Animation duration (ms)
 * @param finalScale Scale cuối cùng (0-1)
 */
export function scaleOut(
  duration: number = durations.normal,
  finalScale: number = 0.95
): AnimationTriggerMetadata {
  return trigger('scaleOut', [
    transition(':leave', [
      animate(
        `${duration}ms ${timingFunctions.easeIn}`,
        style({ opacity: 0, transform: `scale(${finalScale})` })
      ),
    ]),
  ]);
}

/**
 * Combined Fade + Scale In/Out Animation
 * Thường dùng cho Modal, Dialog
 */
export const fadeScaleAnimation: AnimationTriggerMetadata = trigger(
  'fadeScale',
  [
    transition(':enter', [
      style({ opacity: 0, transform: 'scale(0.95)' }),
      animate(
        `${durations.normal}ms ${timingFunctions.easeOut}`,
        style({ opacity: 1, transform: 'scale(1)' })
      ),
    ]),
    transition(':leave', [
      animate(
        `${durations.normal}ms ${timingFunctions.easeIn}`,
        style({ opacity: 0, transform: 'scale(0.95)' })
      ),
    ]),
  ]
);

/**
 * Slide Fade Animation - Slide + Fade combined
 * Thường dùng cho Drawer, Side Panel
 */
export function slideFade(
  direction: 'up' | 'down' | 'left' | 'right' = 'up',
  duration: number = durations.normal,
  distance: number = 20
): AnimationTriggerMetadata {
  const transforms: Record<string, string> = {
    up: `translateY(${distance}px)`,
    down: `translateY(-${distance}px)`,
    left: `translateX(${distance}px)`,
    right: `translateX(-${distance}px)`,
  };

  const initialTransform = transforms[direction];

  return trigger('slideFade', [
    transition(':enter', [
      style({ opacity: 0, transform: initialTransform }),
      animate(
        `${duration}ms ${timingFunctions.easeOut}`,
        style({ opacity: 1, transform: 'translate(0)' })
      ),
    ]),
    transition(':leave', [
      animate(
        `${duration}ms ${timingFunctions.easeIn}`,
        style({ opacity: 0, transform: initialTransform })
      ),
    ]),
  ]);
}

/**
 * Stagger Children Helper
 * Animate children elements với delay giữa mỗi element
 * @param duration Duration cho mỗi element animation (ms)
 * @param staggerDelay Delay giữa các elements (ms)
 * @param animationStyle Style animation cho mỗi element
 */
export function staggerChildren(
  duration: number = durations.normal,
  staggerDelay: number = 50,
  animationStyle: 'fade' | 'slide' | 'scale' = 'fade'
): AnimationTriggerMetadata {
  const styles: Record<string, any> = {
    fade: { opacity: 0 },
    slide: { opacity: 0, transform: 'translateY(20px)' },
    scale: { opacity: 0, transform: 'scale(0.8)' },
  };

  const finalStyle: Record<string, any> = {
    fade: { opacity: 1 },
    slide: { opacity: 1, transform: 'translateY(0)' },
    scale: { opacity: 1, transform: 'scale(1)' },
  };

  return trigger('staggerChildren', [
    transition(':enter', [
      query(
        ':enter',
        [
          style(styles[animationStyle]),
          stagger(staggerDelay, [
            animate(
              `${duration}ms ${timingFunctions.easeOut}`,
              style(finalStyle[animationStyle])
            ),
          ]),
        ],
        { optional: true }
      ),
    ]),
  ]);
}

/**
 * Rotate Animation
 * @param duration Animation duration (ms)
 */
export const rotateAnimation: AnimationTriggerMetadata = trigger('rotate', [
  transition('* => *', [
    animate(`${durations.normal}ms ${timingFunctions.easeInOut}`),
  ]),
]);

/**
 * Height Expand/Collapse Animation
 * Thường dùng cho Accordion, Collapse
 */
export const expandCollapseAnimation: AnimationTriggerMetadata = trigger(
  'expandCollapse',
  [
    transition(':enter', [
      style({ height: 0, opacity: 0, overflow: 'hidden' }),
      animate(
        `${durations.normal}ms ${timingFunctions.easeOut}`,
        style({ height: '*', opacity: 1 })
      ),
    ]),
    transition(':leave', [
      style({ overflow: 'hidden' }),
      animate(
        `${durations.normal}ms ${timingFunctions.easeIn}`,
        style({ height: 0, opacity: 0 })
      ),
    ]),
  ]
);

/**
 * Backdrop Animation (cho modal/drawer backdrops)
 */
export const backdropAnimation: AnimationTriggerMetadata = trigger(
  'backdrop',
  [
    transition(':enter', [
      style({ opacity: 0 }),
      animate(`${durations.normal}ms ${timingFunctions.easeOut}`),
    ]),
    transition(':leave', [
      animate(
        `${durations.normal}ms ${timingFunctions.easeIn}`,
        style({ opacity: 0 })
      ),
    ]),
  ]
);
