import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import './tokenomics.css';

const FadingBackgroundImage = ({ imageUrl, sectionRef }) => {
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"]
  });

  const opacity = useTransform(scrollYProgress, [0.1, 0.25, 0.75, 0.9], [0, 1, 1, 0]);

  return (
    <motion.div
      className="fullscreen-fading-background"
      style={{
        backgroundImage: `url(${imageUrl})`,
        opacity: opacity,
      }}
    />
  );
};

const tokenomicsData = [
  { name: "Public Sale", percentage: 25, color: "#D4AF37" },
  { name: "Team", percentage: 20, color: "#B8860B" },
  { name: "Ecosystem", percentage: 25, color: "#8B6914" },
  { name: "Partnerships", percentage: 10, color: "#5A450C" },
  { name: "Staking", percentage: 15, color: "#483C12" },
  { name: "Reserve", percentage: 5, color: "#362E0E" },
];

const radius = 40;
const circumference = 2 * Math.PI * radius;

const PieSegment = ({ percentage, color, rotation }) => {
  const segmentVariants = {
    hidden: { strokeDashoffset: circumference },
    visible: {
      strokeDashoffset: circumference * (1 - percentage / 100),
      transition: { duration: 1.5, ease: "easeOut" }
    }
  };
  return (
    <motion.circle
      cx="50" cy="50" r={radius}
      fill="transparent"
      stroke={color}
      strokeWidth="20"
      strokeDasharray={circumference}
      transform={`rotate(${rotation} 50 50)`}
      variants={segmentVariants}
    />
  );
};

const Tokenomics = () => {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  
  const glowOpacity = useTransform(scrollYProgress, [0.15, 0.25, 0.75, 0.85], [0, 1, 1, 0]);
  const glowFilter = useTransform(glowOpacity, (opacity) => `drop-shadow(0 0 ${opacity * 15}px var(--gold))`);

  let cumulativeRotation = -90;

  return (
    <div ref={sectionRef} className="tokenomics-section-wrapper">
      <FadingBackgroundImage imageUrl="/gangal3.png" sectionRef={sectionRef} />
      <motion.div className="tokenomics-container" style={{ filter: glowFilter }}>
        <motion.div
          className="pie-chart-container"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.8 }}
          variants={{ visible: { transition: { staggerChildren: 0.2 } } }}
        >
          <svg viewBox="0 0 100 100" className="pie-chart-svg">
            {tokenomicsData.map((segment, index) => {
              const rotation = cumulativeRotation;
              cumulativeRotation += (segment.percentage / 100) * 360;
              return (
                <PieSegment
                  key={index}
                  {...segment}
                  rotation={rotation}
                />
              );
            })}
          </svg>
          <div className="pie-chart-center">
            <span>1B GCT</span>
            Total Supply
          </div>
        </motion.div>
        <div className="token-details">
          <h3>Total Supply: 1B GCT</h3>
          <p>Utility + Governance Token on BSC (future multi-chain)</p>
          
          <table className="tokenomics-table">
              <thead>
                  <tr>
                      <th>Allocation</th>
                      <th>Percentage</th>
                  </tr>
              </thead>
              <tbody>
                  {tokenomicsData.map((item, index) => (
                      <tr key={index}>
                          <td><span className="dot" style={{backgroundColor: item.color}}></span>{item.name}</td>
                          <td>{item.percentage}%</td>
                      </tr>
                  ))}
              </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default Tokenomics;
