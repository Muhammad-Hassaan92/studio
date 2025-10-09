"use client";

import { motion, AnimatePresence } from 'framer-motion';
import useReducedMotion from '@/hooks/use-reduced-motion';
import { ReactNode } from 'react';

interface AnimatedLayoutProps {
  children: ReactNode;
  key: string;
  delayMultiplier?: number;
}

const variants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
};

const transition = {
  duration: 0.35,
  ease: [0.2, 0.8, 0.2, 1],
};

const exitTransition = {
  duration: 0.22,
  ease: 'easeOut',
};

export default function AnimatedLayout({ children, key, delayMultiplier = 1 }: AnimatedLayoutProps) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <>{children}</>;
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={key}
        initial="hidden"
        animate="visible"
        exit="exit"
        variants={variants}
        transition={{ ...transition, delay: (transition.duration / 4) * delayMultiplier }}
        exit-transition={exitTransition}
        layout
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
