import { useState } from 'react';
import type { MediaFile } from '../types';
import { ClipCard } from './ClipCard';

interface ClipGridProps {
  clips: MediaFile[];
  sentinelRef?: React.RefObject<HTMLDivElement | null>;
  loading?: boolean;
  hasMore?: boolean;
  orientation?: 'horizontal' | 'vertical';
  fillMode?: 'cover' | 'contain' | 'fill';
  scrollSpeed?: number;
}

export function ClipGrid({
  clips,
  sentinelRef,
  loading,
  orientation = 'vertical',
  fillMode = 'cover',
  scrollSpeed = 30,
}: ClipGridProps) {
  const [isPaused, setIsPaused] = useState(false);

  // Pause animation on hover
  const handleMouseEnter = () => setIsPaused(true);
  const handleMouseLeave = () => setIsPaused(false);

  if (clips.length === 0 && !loading) {
    return (
      <div className="clip-grid-empty">
        <p>No clips found</p>
      </div>
    );
  }

  // Duplicate clips for seamless loop
  const displayClips = [...clips, ...clips];

  return (
    <div className="clip-slider-container">
      <div
        className={`clip-slider ${isPaused ? 'paused' : ''}`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div
          className="clip-slider-track"
          style={{ animationDuration: `${scrollSpeed}s` }}
        >
          {displayClips.map((clip, index) => (
            <div key={`${clip.id}-${index}`} className="clip-slider-item">
              <ClipCard
                clip={clip}
                orientation={orientation}
                fillMode={fillMode}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Hidden sentinel for loading more */}
      <div ref={sentinelRef} className="scroll-sentinel" />

      {loading && (
        <div className="loading-indicator">
          <div className="spinner" />
          <span>Loading clips...</span>
        </div>
      )}
    </div>
  );
}
