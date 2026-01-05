interface ViewControlsProps {
  orientation: 'horizontal' | 'vertical';
  fillMode: 'cover' | 'contain' | 'fill';
  onOrientationChange: (orientation: 'horizontal' | 'vertical') => void;
  onFillModeChange: (fillMode: 'cover' | 'contain' | 'fill') => void;
}

export function ViewControls({
  orientation,
  fillMode,
  onOrientationChange,
  onFillModeChange,
}: ViewControlsProps) {
  return (
    <div className="view-controls">
      <div className="control-group">
        <span className="control-label">Layout:</span>
        <div className="button-group">
          <button
            className={`icon-button ${orientation === 'horizontal' ? 'active' : ''}`}
            onClick={() => onOrientationChange('horizontal')}
            title="Horizontal (Landscape)"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <rect x="2" y="6" width="20" height="12" rx="2" stroke="currentColor" strokeWidth="2" fill="none"/>
            </svg>
          </button>
          <button
            className={`icon-button ${orientation === 'vertical' ? 'active' : ''}`}
            onClick={() => onOrientationChange('vertical')}
            title="Vertical (Portrait)"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="2" width="12" height="20" rx="2" stroke="currentColor" strokeWidth="2" fill="none"/>
            </svg>
          </button>
        </div>
      </div>

      <div className="control-group">
        <span className="control-label">Fill:</span>
        <div className="button-group">
          <button
            className={`text-button ${fillMode === 'cover' ? 'active' : ''}`}
            onClick={() => onFillModeChange('cover')}
            title="Cover - fill and crop"
          >
            Cover
          </button>
          <button
            className={`text-button ${fillMode === 'contain' ? 'active' : ''}`}
            onClick={() => onFillModeChange('contain')}
            title="Contain - fit entire image"
          >
            Fit
          </button>
          <button
            className={`text-button ${fillMode === 'fill' ? 'active' : ''}`}
            onClick={() => onFillModeChange('fill')}
            title="Fill - stretch to fill"
          >
            Stretch
          </button>
        </div>
      </div>
    </div>
  );
}
