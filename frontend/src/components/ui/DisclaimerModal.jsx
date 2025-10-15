import React from 'react';
import './disclaimer-modal.css';

const DisclaimerModal = ({ onClose, onAgree }) => {
  return (
    <div className="disclaimer-modal-overlay" onClick={onClose}>
      <div className="disclaimer-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="disclaimer-modal-header">
          <h2>Fair Launch Policy</h2>
          <button className="close-button" onClick={onClose}>&times;</button>
        </div>
        <div className="disclaimer-modal-body">
          <p className="disclaimer-text">
            To ensure a fair and stable launch for our community, initial purchases in the presale are limited.
          </p>
          <div className="limits-box">
            <span>Minimum Purchase: <strong>$0.50</strong></span>
            <span>Maximum Purchase: <strong>$50.00</strong></span>
          </div>
          <p className="disclaimer-text">
            This approach prevents large "whale" purchases, promotes wider token distribution, and supports the long-term health of the Green Candle ecosystem.
          </p>
          <button onClick={onAgree} className="agree-button">
            I Understand & Proceed
          </button>
        </div>
      </div>
    </div>
  );
};

export default DisclaimerModal;
