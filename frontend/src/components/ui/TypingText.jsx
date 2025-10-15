import { useState, useEffect, useRef } from 'react';
import { useInView } from 'framer-motion';
import './ui-components.css';

const TypingText = ({ text, speed = 40 }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, margin: "-100px" });
  const [displayedText, setDisplayedText] = useState('');
  const timeoutIdRef = useRef(null);

  useEffect(() => {
    const startTyping = () => {
      let i = 0;
      setDisplayedText('');

      const typeCharacter = () => {
        if (i < text.length) {
          setDisplayedText(prev => text.substring(0, i + 1));
          i++;
          timeoutIdRef.current = setTimeout(typeCharacter, speed);
        }
      };
      typeCharacter();
    };

    if (isInView) {
      startTyping();
    } else {
      clearTimeout(timeoutIdRef.current);
      setDisplayedText('');
    }

    return () => clearTimeout(timeoutIdRef.current);
  }, [isInView, text, speed]);

  const isComplete = displayedText.length === text.length;

  return (
    <p ref={ref} className={`section-subtitle typing-container ${isComplete ? 'completed' : ''}`}>
      {displayedText}
      <span className="typing-cursor">|</span>
    </p>
  );
};
export default TypingText;
