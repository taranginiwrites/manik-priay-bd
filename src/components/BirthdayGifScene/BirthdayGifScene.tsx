import React from 'react';
import { motion } from 'framer-motion';
import { ASSET_CONFIG } from '../../config/assets';
import './BirthdayGifScene.css';

interface BirthdayGifSceneProps {
  isRevealed: boolean;
}

export const BirthdayGifScene: React.FC<BirthdayGifSceneProps> = ({
  isRevealed,
}) => {
  return (
    <motion.section
      className="scene-layer birthday-gif-scene"
      aria-label="Happy Birthday Malik animated surprise"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.9, ease: 'easeOut' }}
      exit={{ opacity: 0, transition: { duration: 0.85, ease: 'easeInOut' } }}
    >
      <div className="birthday-gif-stage">
        <motion.div
          className="birthday-gif-aura ambient-animated"
          animate={{ opacity: isRevealed ? 1 : 0.4 }}
          transition={{ duration: 1.1 }}
        />

        <motion.img
          src={ASSET_CONFIG.gifs.soni}
          alt="Happy Birthday Malik animated greeting"
          className="birthday-gif-media"
          draggable={false}
          animate={{
            scale: isRevealed ? 1 : 0.96,
          }}
          transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </motion.section>
  );
};
