import { useRef, useEffect } from 'react';
import { motion, useInView, useAnimationControls } from 'framer-motion';
import './ui-components.css';

const AnimatedCard = ({ imageUrl }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: false, amount: 0.3 });
    const controls = useAnimationControls();

    useEffect(() => {
        const sequence = async () => {
            if (isInView) {
                await controls.start({
                    x: [0, -8, 8, -5, 5, 0],
                    transition: { duration: 0.5, ease: 'easeInOut' }
                });
                await controls.start({
                    rotateY: [0, 360],
                    transition: { duration: 1.8, ease: 'easeOut' }
                });
                await controls.start({
                    scale: [1, 1.2, 1],
                    rotate: [0, 8, -8, 0],
                    transition: { duration: 2.5, ease: 'backInOut', times: [0, 0.3, 0.7, 1] }
                });
            } else {
                controls.set({ x: 0, rotateY: 0, scale: 1, rotate: 0 });
            }
        };
        sequence();
    }, [isInView, controls]);

    return (
        <div ref={ref} style={{ perspective: '1200px' }}>
            <motion.div
                className="animated-card"
                animate={controls}
                style={{ transformStyle: 'preserve-3d' }}
            >
                <img src={imageUrl} alt="Animated brand logo" />
            </motion.div>
        </div>
    );
};

export default AnimatedCard;
