import { useState, useRef } from 'react';
import type { MediaFile } from '../types';
import { getDownloadUrl } from '../api/client';

interface ClipCardProps {
  clip: MediaFile;
  orientation?: 'horizontal' | 'vertical';
  fillMode?: 'cover' | 'contain' | 'fill';
}

function formatDuration(seconds?: number): string {
  if (!seconds) return '--:--';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function ClipCard({ clip, orientation = 'vertical', fillMode = 'cover' }: ClipCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Get thumbnail - it's an array of thumbnail URLs
  const clipAny = clip as any;
  const thumbnails = clipAny.thumbnails;
  const thumbnailUrl = Array.isArray(thumbnails) && thumbnails.length > 0
    ? thumbnails[0]
    : clip.thumbnailUrl || clipAny.thumbnail;

  const aspectRatio = orientation === 'horizontal' ? '16 / 9' : '9 / 16';

  // Check for direct playback URL in clip object
  const clipPlaybackUrl = clipAny.playbackUrl || clipAny.streamUrl || clipAny.videoUrl || clipAny.url;

  const handlePlay = async () => {
    if (isPlaying) {
      // Stop playing
      if (videoRef.current) {
        videoRef.current.pause();
      }
      setIsPlaying(false);
      return;
    }

    // Start playing - use direct URL if available, otherwise fetch
    if (clipPlaybackUrl) {
      setVideoUrl(clipPlaybackUrl);
      setIsPlaying(true);
    } else if (!videoUrl) {
      setLoading(true);
      setError(null);
      try {
        const url = await getDownloadUrl(clip.id);
        setVideoUrl(url);
        setIsPlaying(true);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load video');
      } finally {
        setLoading(false);
      }
    } else {
      setIsPlaying(true);
      // Ensure video plays when we already have URL
      setTimeout(() => {
        videoRef.current?.play().catch(() => {});
      }, 0);
    }
  };

  const handleVideoEnded = () => {
    setIsPlaying(false);
  };

  return (
    <div className={`clip-card ${isPlaying ? 'playing' : ''}`}>
      <div className="clip-thumbnail" style={{ aspectRatio }} onClick={handlePlay}>
        {isPlaying && videoUrl ? (
          <video
            ref={videoRef}
            src={videoUrl}
            autoPlay
            controls
            playsInline
            onEnded={handleVideoEnded}
            style={{ objectFit: fillMode }}
            onLoadedData={() => {
              videoRef.current?.play().catch(() => {});
            }}
            onError={() => {
              setError('Failed to play video');
              setIsPlaying(false);
            }}
          />
        ) : (
          <>
            {thumbnailUrl ? (
              <img src={thumbnailUrl} alt={clip.originalFileName} style={{ objectFit: fillMode }} />
            ) : (
              <div className="clip-thumbnail-placeholder">
                <span>No thumbnail</span>
              </div>
            )}
            {loading ? (
              <div className="clip-loading">
                <div className="spinner" />
              </div>
            ) : (
              <div className="clip-play-overlay">
                <div className="play-icon">▶</div>
              </div>
            )}
            {error && <div className="clip-error">{error}</div>}
            <div className="clip-duration">{formatDuration(clip.duration || (clip as any).lengthSeconds)}</div>
          </>
        )}
      </div>
    </div>
  );
}
