'use client';

import { MotionScope } from '@/components/providers/motion-scope';

import * as React from 'react';
import {
  m as motion,
  type HTMLMotionProps,
  type LegacyAnimationControls,
  type TargetAndTransition,
  type Transition,
} from 'motion/react';

import { useAutoHeight } from '@/hooks/use-auto-height';
import { Slot, WithAsChild } from '@/components/animate-ui/primitives/animate/slot';

type AutoHeightProps = WithAsChild<
  {
    children: React.ReactNode;
    deps?: React.DependencyList;
    animate?: TargetAndTransition | LegacyAnimationControls;
    transition?: Transition;
  } & Omit<HTMLMotionProps<'div'>, 'animate'>
>;

function AutoHeightInner({
  children,
  deps = [],
  transition = {
    type: 'spring',
    stiffness: 300,
    damping: 30,
    bounce: 0,
    restDelta: 0.01,
  },
  style,
  animate,
  asChild = false,
  ...props
}: AutoHeightProps) {
  const { ref, height } = useAutoHeight<HTMLDivElement>(deps);
  // The first measured height is applied at once; only later changes animate,
  // so the box never springs open while the page loads.
  const [settled, setSettled] = React.useState(false);
  React.useEffect(() => {
    if (settled || height === 0) return;
    const id = setTimeout(() => setSettled(true), 1500);
    return () => clearTimeout(id);
  }, [height, settled]);

  const Comp = asChild ? Slot : motion.div;

  return (
    <Comp
      style={{ overflow: 'hidden', ...style }}
      initial={false}
      animate={{ height: height || 'auto', ...animate }}
      transition={settled ? transition : { duration: 0 }}
      {...props}
    >
      <div ref={ref}>{children}</div>
    </Comp>
  );
}

/** Motion loads with this component only (see MotionScope). */
function AutoHeight(props: AutoHeightProps) {
  return (
    <MotionScope>
      <AutoHeightInner {...props} />
    </MotionScope>
  );
}

export { AutoHeight, type AutoHeightProps };
