"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import useReducedMotion from "@/hooks/use-reduced-motion";

interface StaggeredListProps {
  children: React.ReactNode;
  staggerMs?: number;
  initialDelayMs?: number;
  className?: string;
}

const listVariants = {
  visible: (i: number = 1) => ({
    opacity: 1,
    y: 0,
    transition: {
      when: "beforeChildren",
      staggerChildren: 0.06,
      delay: i * 0.25,
    },
  }),
  hidden: {
    opacity: 0,
    y: 20,
    transition: {
      when: "afterChildren",
    },
  },
};

const itemVariants = {
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
  hidden: { opacity: 0, y: 15 },
};

export function StaggeredList({
  children,
  staggerMs = 60,
  initialDelayMs = 0,
  className,
}: StaggeredListProps) {
  const reducedMotion = useReducedMotion();
  const childrenArray = React.Children.toArray(children);

  if (reducedMotion) {
    return <>{children}</>;
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        delayChildren: initialDelayMs / 1000,
        staggerChildren: staggerMs / 1000,
      },
    },
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { duration: 0.4, ease: "easeOut" } },
  };


  return (
    <motion.div
      className={className}
      variants={container}
      initial="hidden"
      animate="show"
    >
      <AnimatePresence>
        {childrenArray.map((child, index) => (
          <motion.div key={index} variants={item}>
            {child}
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
