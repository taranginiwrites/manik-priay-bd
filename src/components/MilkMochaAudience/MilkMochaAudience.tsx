import React from 'react';
import { motion } from 'framer-motion';
import { ASSET_CONFIG } from '../../config/assets';
import './MilkMochaAudience.css';

export const MilkMochaAudience: React.FC = () => {
  return (
    <motion.div
      className="scene-layer milk-mocha-audience"
      aria-label="Milk and Mocha birthday audience"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.75, ease: 'easeInOut' } }}
      transition={{ duration: 0.6 }}
    >
      <div className="audience-spotlight audience-spotlight--left" aria-hidden="true" />
      <div className="audience-spotlight audience-spotlight--right" aria-hidden="true" />

      <motion.div
        className="audience-member audience-member--left"
        initial={{ opacity: 0, x: -60, scale: 0.85 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="audience-bob ambient-animated">
          <div className="audience-hearts" aria-hidden="true">
            <span className="audience-heart-dot">♥</span>
            <span className="audience-heart-dot">✦</span>
          </div>
          <img
            src={ASSET_CONFIG.gifs.milkMocha}
            alt="Milk and Mocha cheering from the left"
            className="audience-gif"
            draggable={false}
          />
        </div>
      </motion.div>

      <motion.div
        className="audience-member audience-member--right"
        initial={{ opacity: 0, x: 60, scale: 0.85 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ duration: 0.85, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="audience-bob ambient-animated">
          <div className="audience-hearts" aria-hidden="true">
            <span className="audience-heart-dot">✦</span>
            <span className="audience-heart-dot">♥</span>
          </div>
          <img
            src={ASSET_CONFIG.gifs.milkMocha}
            alt="Milk and Mocha cheering from the right"
            className="audience-gif audience-gif--mirrored"
            draggable={false}
          />
        </div>
      </motion.div>
    </motion.div>
  );
};
