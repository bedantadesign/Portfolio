import React from 'react';
import styles from './CameraControlCard.module.css';

type CameraControlCardProps = {
  online: boolean;
  onPanTilt: (dx: number, dy: number) => void;
  onZoom: (delta: number) => void;
  onFocus: (delta: number) => void;
  onSave: () => void;
  onSnapshot: () => void;
};

const CameraControlCard: React.FC<CameraControlCardProps> = ({
  online,
  onPanTilt,
  onZoom,
  onFocus,
  onSave,
  onSnapshot,
}) => {
  const handlePan = (dx: number, dy: number) => () => onPanTilt(dx, dy);
  const handleZoom = (delta: number) => () => onZoom(delta);
  const handleFocus = (delta: number) => () => onFocus(delta);

  return (
    <div id="cameraPanel" className={styles.card}>
      {/* Header */}
      <div className={styles.headerRow}>
        <span className={styles.title}>Camera System</span>
        <span className={styles.status} aria-label="Status: Online">
          <span
            className={styles.statusDot}
            style={{ backgroundColor: online ? 'green' : 'red' }}
          ></span>{' '}
          {online ? 'Online' : 'Offline'}
        </span>
      </div>

      {/* Subheader */}
      <div className={styles.subheaderRow}>
        <span>Pan / Tilt</span>
        <span>Local</span>
      </div>

      {/* PTZ D‑pad */}
      <div className={styles.ptzArea}>
        <button
          className={styles.ptzBtn}
          onClick={handlePan(0, -1)}
          aria-label="Pan up"
        >
          ↑
        </button>
        <div className={styles.ptzCluster}>
          <button
            className={styles.ptzBtn}
            onClick={handlePan(-1, 0)}
            aria-label="Pan left"
          >
            ←
          </button>
          <button
            className={styles.ptzCenterBtn}
            onClick={handlePan(0, 0)}
            aria-label="Center/Stop"
          >
            •
          </button>
          <button
            className={styles.ptzBtn}
            onClick={handlePan(1, 0)}
            aria-label="Pan right"
          >
            →
          </button>
        </div>
        <button
          className={styles.ptzBtn}
          onClick={handlePan(0, 1)}
          aria-label="Pan down"
        >
          ↓
        </button>
      </div>

      {/* Controls row */}
      <div className={styles.controlsRow}>
        {/* Zoom */}
        <div className={styles.controlColumn}>
          <div className={styles.controlLabel}>ZOOM</div>
          <button
            className={styles.controlBtn}
            onClick={handleZoom(1)}
            aria-label="Zoom in"
          >
            +
          </button>
          <button
            className={styles.controlBtn}
            onClick={handleZoom(-1)}
            aria-label="Zoom out"
          >
            –
          </button>
        </div>
        {/* Focus */}
        <div className={styles.controlColumn}>
          <div className={styles.controlLabel}>FOCUS</div>
          <button
            className={styles.controlBtn}
            onClick={handleFocus(1)}
            aria-label="Focus farther"
          >
            o
          </button>
          <button
            className={styles.controlBtn}
            onClick={handleFocus(-1)}
            aria-label="Focus nearer"
          >
            •
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className={styles.footerRow}>
        <button className={styles.secondaryBtn} onClick={onSave} aria-label="Save camera position">
          ⬇ Save Pos
        </button>
        <button className={styles.primaryBtn} onClick={onSnapshot} aria-label="Take snapshot">
          📷 Snapshot
        </button>
      </div>
    </div>
  );
};

export default CameraControlCard;
