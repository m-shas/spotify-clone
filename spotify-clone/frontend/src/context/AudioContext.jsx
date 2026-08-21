import { createContext, useContext, useState, useRef, useEffect } from 'react';

const AudioContext = createContext();

export const useAudio = () => useContext(AudioContext);

export const AudioProvider = ({ children }) => {
    const [currentTrack, setCurrentTrack] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [volume, setVolume] = useState(0.5);
    const [progress, setProgress] = useState(0);
    const [duration, setDuration] = useState(0);

    const audioRef = useRef(new Audio());

    useEffect(() => {
        const audio = audioRef.current;

        const handleTimeUpdate = () => setProgress(audio.currentTime);
        const handleLoadedMetadata = () => setDuration(audio.duration);
        const handleEnded = () => setIsPlaying(false);

        audio.addEventListener('timeupdate', handleTimeUpdate);
        audio.addEventListener('loadedmetadata', handleLoadedMetadata);
        audio.addEventListener('ended', handleEnded);

        return () => {
            audio.removeEventListener('timeupdate', handleTimeUpdate);
            audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
            audio.removeEventListener('ended', handleEnded);
        };
    }, []);

    useEffect(() => {
        audioRef.current.volume = volume;
    }, [volume]);

    const playTrack = (track) => {
        if (currentTrack?.id === track.id) {
            togglePlay();
            return;
        }

        const audio = audioRef.current;
        audio.src = track.src; // Ensure track object has 'src'
        audio.play().then(() => setIsPlaying(true)).catch(e => console.error("Play failed", e));
        setCurrentTrack(track);
    };

    const togglePlay = () => {
        const audio = audioRef.current;
        if (isPlaying) {
            audio.pause();
            setIsPlaying(false);
        } else {
            if (!audio.src && currentTrack) {
                audio.src = currentTrack.src;
            }
            if (audio.src) {
                audio.play().then(() => setIsPlaying(true));
            }
        }
    };

    const handleSeek = (value) => {
        const audio = audioRef.current;
        audio.currentTime = value;
        setProgress(value);
    };

    const value = {
        currentTrack,
        isPlaying,
        volume,
        setVolume,
        progress,
        duration,
        playTrack,
        togglePlay,
        handleSeek
    };

    return (
        <AudioContext.Provider value={value}>
            {children}
        </AudioContext.Provider>
    );
};
