import React, { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";
// --- 1. Import 'animate' directly ---
import { motion, useAnimation, animate } from "framer-motion";

// Helper function to animate the count
function animateCount(from, to, callback) {
  const duration = 1.5; // Animation duration in seconds

  // --- 2. Call 'animate' directly ---
  // We animate from the 'from' number to the 'to' number
  const animation = animate(from, to, {
    duration: duration,
    ease: "easeOut",
    onUpdate: (latest) => {
      // 'latest' is the current number in the animation
      callback(Math.round(latest));
    },
  });

  return () => animation.stop();
}

const AnimatedCounter = ({ from, to }) => {
  const [count, setCount] = useState(from);
  const controls = useAnimation();
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.5, 
  });

  useEffect(() => {
    if (inView) {
      controls.start("visible");
      // Pass the 'setCount' function as the callback
      const stopAnimation = animateCount(from, to, setCount);
      return stopAnimation;
    }
  }, [inView, from, to, controls]);

  return (
    <motion.div
      ref={ref}
      animate={controls}
      initial="hidden"
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 },
      }}
      transition={{ duration: 0.5 }}
    >
      {count.toLocaleString()}
    </motion.div>
  );
};

export default AnimatedCounter;

