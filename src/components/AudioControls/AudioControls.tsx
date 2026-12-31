import React, { useEffect, useState } from 'react';
import { AudioManager } from '../../audio/AudioManager';
import './AudioControls.css';

interface AudioControlsProps {
  visible: boolean;
}

export const AudioControls: React.FC<AudioControlsProps> = ({ visible }) => {
  const [state, setState] = useState({
    isMuted: AudioManager.isMuted,
    autoplayBlocked: AudioManager.autoplayBlocked,
  });

  useEffect(() => {
    return AudioManager.subscribe(setState);
  }, []);

  if (!visible) return null;

  const handleToggle = () => {
    if (state.autoplayBlocked && !state.isMuted) {
      AudioManager.unlock();
      return;
    }
    AudioManager.setMuted(!state.isMuted);
  };

  const label = state.isMuted
    ? 'Sound Muted'
    : state.autoplayBlocked
    ? 'Enable Sound'
    : 'Sound On';

  return (
    <button
      type="button"
      className={`audio-control-btn ${
        state.autoplayBlocked && !state.isMuted ? 'audio-control-btn--attention' : ''
      }`}
      onClick={handleToggle}
      aria-label={state.isMuted ? 'Unmute celebration sound effects and music' : 'Mute celebration sound effects and music'}
      aria-pressed={!state.isMuted}
    >
      {state.isMuted ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M11 5L6 9H2v6h4l5 4V5z" />
          <line x1="23" y1="9" x2="17" y2="15" />
          <line x1="17" y1="9" x2="23" y2="15" />
        </svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M11 5L6 9H2v6h4l5 4V5z" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
      )}
      <span>{label}</span>
    </button>
  );
};
