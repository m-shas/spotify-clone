import { PlayCircle, PauseCircle, SkipBack, SkipForward, Shuffle, Repeat, SpeakerHigh, List } from '@phosphor-icons/react';
import { useAudio } from '../../context/AudioContext';
import styles from './Player.module.css';

const Player = () => {
    const {
        currentTrack,
        isPlaying,
        togglePlay,
        volume,
        setVolume,
        progress,
        duration,
        handleSeek
    } = useAudio();

    const formatTime = (time) => {
        if (isNaN(time)) return "0:00";
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return \`\${minutes}:\${seconds.toString().padStart(2, '0')}\`;
  };

  return (
    <div className={styles.player}>
      <div className={styles.trackInfo}>
        <img 
            src={currentTrack?.image || "https://placehold.co/56x56/222/FFF?text=..."} 
            alt="Track Cover" 
            className={styles.cover} 
        />
        <div className={styles.trackText}>
            <span className={styles.trackTitle}>{currentTrack?.title || "No Track Selected"}</span>
            <span className={styles.trackArtist}>{currentTrack?.description || "Select a track to play"}</span>
        </div>
      </div>

      <div className={styles.controls}>
        <div className={styles.playbackButtons}>
            <button className={styles.controlBtn}><Shuffle size={20} /></button>
            <button className={styles.controlBtn}><SkipBack size={20} weight="fill" /></button>
            <button className={styles.playBtn} onClick={togglePlay} disabled={!currentTrack}>
                {isPlaying ? <PauseCircle size={40} weight="fill" /> : <PlayCircle size={40} weight="fill" />}
            </button>
            <button className={styles.controlBtn}><SkipForward size={20} weight="fill" /></button>
            <button className={styles.controlBtn}><Repeat size={20} /></button>
        </div>
        <div className={styles.playbackBar}>
            <span className={styles.timeStr}>{formatTime(progress)}</span>
            <div className={styles.progressBar} onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const width = rect.width;
                const seekTo = (x / width) * duration;
                handleSeek(seekTo);
            }}>
                <div className={styles.progress} style={{ width: \`\${(progress / duration) * 100}%\` }}></div>
            </div>
            <span className={styles.timeStr}>{formatTime(duration)}</span>
        </div>
      </div>

      <div className={styles.extraControls}>
        <button className={styles.controlBtn}><List size={20} /></button>
        <div className={styles.volumeControl}>
           <SpeakerHigh size={20} />
           <input 
             type="range" 
             min="0" 
             max="1" 
             step="0.01"
             value={volume} 
             onChange={(e) => setVolume(parseFloat(e.target.value))} 
             className={styles.volumeSlider}
           />
        </div>
      </div>
    </div>
  );
};

export default Player;
