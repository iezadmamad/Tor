import { motion } from 'framer-motion';
import './roadmap.css';

const roadmapData = [
  { time: "Q4 2025", title: "Launch", description: "Token launch, pre-sale, K2T program kick-off." },
  { time: "Q1–Q2 2026", title: "Pilots", description: "Solar microgrids, AI forecasting, water R&D labs, Grid Guardians beta." },
  { time: "2027+", title: "Expansion", description: "Global energy trading, desalination megaprojects, smart irrigation." }
];

// The corrected, clean "slide up from bottom" animation
const itemVariants = {
  hidden: {
    opacity: 0,
    y: 50, // Start 50px below its final position
  },
  visible: {
    opacity: 1,
    y: 0, // Animate to its final position
    transition: {
      duration: 0.8,
      ease: "easeOut",
    },
  },
};

const Roadmap = () => (
  <div className="roadmap-container">
    {roadmapData.map((item, index) => {
      return (
        <motion.div
          key={index}
          className="roadmap-item"
          variants={itemVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.3 }} // amount adjusted for better trigger
        >
          <div className="roadmap-content">
            <span className="roadmap-time">{item.time}</span>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </div>
        </motion.div>
      );
    })}
  </div>
);
export default Roadmap;
