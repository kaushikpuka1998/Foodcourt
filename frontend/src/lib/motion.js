export const durations = {
  micro: 0.18,
  base: 0.26,
  slow: 0.42
};

export const easings = {
  enter: [0.22, 1, 0.36, 1],
  exit: [0.4, 0, 1, 1]
};

export const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: durations.base, ease: easings.enter }
  }
};

export const stagger = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.05
    }
  }
};

export const heroContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.08
    }
  }
};

export const heroItem = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: durations.slow, ease: easings.enter }
  }
};

export const floatingCard = {
  hidden: { opacity: 0, y: 22, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: durations.slow, ease: easings.enter }
  }
};

export const scrollReveal = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.38, ease: easings.enter }
  }
};

export const listContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04
    }
  }
};

export const listItem = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: durations.base, ease: easings.enter }
  }
};

export const statCardMotion = {
  hidden: { opacity: 0, y: 14, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: durations.base, ease: easings.enter }
  }
};

export const pageMotion = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0, transition: { duration: durations.base, ease: easings.enter } },
  exit: { opacity: 0, y: 10, transition: { duration: 0.16, ease: easings.exit } }
};

export const tabMotion = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.22, ease: easings.enter } },
  exit: { opacity: 0, y: 8, transition: { duration: 0.14, ease: easings.exit } }
};

export const modalMotion = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.22, ease: easings.enter } },
  exit: { opacity: 0, y: 10, scale: 0.98, transition: { duration: 0.16, ease: easings.exit } }
};

export const drawerMotion = {
  hidden: { x: '100%' },
  visible: { x: 0, transition: { duration: 0.3, ease: easings.enter } },
  exit: { x: '100%', transition: { duration: 0.18, ease: easings.exit } }
};

export const hoverLift = {
  rest: { y: 0, scale: 1 },
  hover: { y: -4, scale: 1.01, transition: { duration: durations.micro, ease: easings.enter } },
  tap: { y: -1, scale: 0.985, transition: { duration: 0.12, ease: easings.exit } }
};
