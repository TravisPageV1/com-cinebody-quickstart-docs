import { useState, useRef, useCallback } from 'react';
import { uploadVideo, isValidVideoFile, type UploadProgress } from '../api/upload';

interface UploadButtonProps {
  projectId: string;
  onUploadComplete?: () => void;
}

export function UploadButton({ projectId, onUploadComplete }: UploadButtonProps) {
  const [progress, setProgress] = useState<UploadProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isUploading = progress !== null && progress.phase !== 'done' && progress.phase !== 'error';

  const handleClick = useCallback(() => {
    if (!isUploading) {
      fileInputRef.current?.click();
    }
  }, [isUploading]);

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset input so same file can be selected again
    e.target.value = '';

    // Validate file type
    if (!isValidVideoFile(file)) {
      setError('Please select a valid video file (MP4, MOV, AVI, WebM)');
      return;
    }

    // Check file size (warn if > 500MB)
    const maxSize = 500 * 1024 * 1024;
    if (file.size > maxSize) {
      const sizeMB = (file.size / 1024 / 1024).toFixed(0);
      const confirm = window.confirm(
        `This file is ${sizeMB}MB. Large uploads may take a while. Continue?`
      );
      if (!confirm) return;
    }

    setError(null);
    setProgress({ phase: 'preparing', currentChunk: 0, totalChunks: 0, percentage: 0 });

    try {
      await uploadVideo(projectId, file, setProgress);
      onUploadComplete?.();

      // Clear progress after a delay
      setTimeout(() => setProgress(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
      setTimeout(() => {
        setProgress(null);
        setError(null);
      }, 5000);
    }
  }, [projectId, onUploadComplete]);

  const getButtonText = () => {
    if (!progress) return 'Upload Now';

    switch (progress.phase) {
      case 'preparing':
        return 'Preparing...';
      case 'uploading':
        return `Uploading ${progress.percentage}%`;
      case 'completing':
        return 'Finishing...';
      case 'done':
        return 'Uploaded!';
      case 'error':
        return 'Failed';
      default:
        return 'Upload Now';
    }
  };

  return (
    <div className="upload-button-container">
      <input
        ref={fileInputRef}
        type="file"
        accept="video/mp4,video/quicktime,video/x-msvideo,video/webm,.mp4,.mov,.avi,.webm"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />

      <button
        className={`upload-button ${isUploading ? 'uploading' : ''} ${progress?.phase === 'done' ? 'success' : ''} ${progress?.phase === 'error' ? 'error' : ''}`}
        onClick={handleClick}
        disabled={isUploading}
      >
        {getButtonText()}

        {isUploading && (
          <div
            className="upload-progress-bar"
            style={{ width: `${progress?.percentage || 0}%` }}
          />
        )}
      </button>

      {error && <div className="upload-error">{error}</div>}
    </div>
  );
}
