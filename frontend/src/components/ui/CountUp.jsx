import { useEffect, useRef } from "react";
import { useInView, animate } from "framer-motion";

const CountUp = ({ to, prefix = "", suffix = "" }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, margin: "-100px" }); // Animations re-trigger

  useEffect(() => {
    if (isInView && ref.current) {
      const node = ref.current;
      const controls = animate(parseFloat(node.textContent.replace(/,/g, '')) || 0, to, {
        duration: 2.5, // Smoother animation
        onUpdate(value) {
            if (suffix === "B") {
               node.textContent = (value / 1000000000).toFixed(2);
            } else {
               node.textContent = Math.round(value).toLocaleString('en-US');
            }
        },
        onComplete() {
            if (suffix === "B") {
                node.textContent = (to / 1000000000).toFixed(0);
            }
        }
      });
      return () => controls.stop();
    }
  }, [isInView, to, suffix]);

  return (
    <>
      {prefix}<span ref={ref}>0</span>{suffix}
    </>
  );
};

export default CountUp;
