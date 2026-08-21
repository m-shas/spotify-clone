import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAudio } from '../context/AudioContext';
import { PlayCircle, PauseCircle, Scissors, ArrowLeft, MusicNotes } from '@phosphor-icons/react';

const MOCK_PLAYLISTS = {
    '1': { title: "Top Hits 2024", description: "The hottest tracks right now.", image: "https://placehold.co/300x300/1e1e1e/FFF?text=Top+Hits" },
    '2': { title: "Chill Vibes", description: "Relax and unwind.", image: "https://placehold.co/300x300/2a2a2a/FFF?text=Chill" },
    '3': { title: "Coding Focus", description: "Deep work music for programmers.", image: "https://placehold.co/300x300/181818/FFF?text=Code" },
    '4': { title: "Gym Motivation", description: "Crush your workout.", image: "https://placehold.co/300x300/333/FFF?text=Gym" },
    '5': { title: "Indie Mix", description: "Best new indie tracks.", image: "https://placehold.co/300x300/444/FFF?text=Indie" },
    '6': { title: "Throwback", description: "Hits from the 2000s.", image: "https://placehold.co/300x300/555/FFF?text=2000s" },
};

const Playlist = () => {
    const { id } = useParams();
    const playlist = MOCK_PLAYLISTS[id] || { title: 'Custom Playlist', description: 'Your personal collection', image: 'https://placehold.co/300x300/181818/FFF?text=Playlist' };
    const [songs, setSongs] = useState([]);
    const [selectedSongId, setSelectedSongId] = useState('');
    const [startTime, setStartTime] = useState(0);
    const [endTime, setEndTime] = useState(30);
    const [cutting, setCutting] = useState(false);
    const [cutMessage, setCutMessage] = useState('');
    
    const { currentTrack, isPlaying, playTrack, togglePlay } = useAudio();

    const fetchSongs = () => {
        fetch('http://localhost:5000/api/songs')
            .then(res => {
                if (!res.ok) throw new Error('Failed to fetch songs');
                return res.json();
            })
            .then(data => {
                // If there are uploaded songs in database, use them. 
                // Otherwise use default mock tracks for this playlist.
                if (data.length > 0) {
                    setSongs(data);
                } else {
                    const defaultTracks = [
                        { _id: '1', title: `${playlist.title} Track 1`, artist: 'Artist One', duration: 180, src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
                        { _id: '2', title: `${playlist.title} Track 2`, artist: 'Artist Two', duration: 220, src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
                        { _id: '3', title: `${playlist.title} Track 3`, artist: 'Artist Three', duration: 150, src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' }
                    ];
                    setSongs(defaultTracks);
                }
            })
            .catch(err => {
                console.error(err);
                const defaultTracks = [
                    { _id: '1', title: `${playlist.title} Track 1`, artist: 'Artist One', duration: 180, src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' }
                ];
                setSongs(defaultTracks);
            });
    };

    useEffect(() => {
        fetchSongs();
    }, [id]);

    const handlePlay = (song) => {
        const track = {
            id: song._id || song.id,
            title: song.title,
            description: song.artist,
            src: song.src || `http://localhost:5000/${song.filePath}`,
            image: playlist.image
        };

        if (currentTrack?.id === track.id) {
            togglePlay();
        } else {
            playTrack(track);
        }
    };

    const handleCutSong = async (e) => {
        e.preventDefault();
        if (!selectedSongId) {
            setCutMessage('Please select a song to cut.');
            return;
        }

        setCutting(true);
        setCutMessage('');

        try {
            const res = await fetch('http://localhost:5000/api/songs/cut', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    songId: selectedSongId,
                    startTime: parseFloat(startTime),
                    endTime: parseFloat(endTime)
                })
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || 'Failed to cut song');
            }

            setCutMessage('Song cut successfully! New song added to library. 🎉');
            fetchSongs(); // Refresh track list
        } catch (err) {
            console.error(err);
            setCutMessage(err.message || 'Error occurred during cutting.');
        } finally {
            setCutting(false);
        }
    };

    const formatDuration = (seconds) => {
        if (!seconds) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div style={{
            padding: '24px',
            backgroundColor: 'var(--background-elevated-base)',
            height: '100%',
            borderRadius: '8px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '32px'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Link to="/" style={{ color: 'var(--text-subdued)', display: 'flex', alignItems: 'center', gap: '4px', textDecoration: 'none' }}>
                    <ArrowLeft size={20} /> Back
                </Link>
            </div>

            {/* Header / Banner */}
            <div style={{
                display: 'flex',
                alignItems: 'end',
                gap: '24px',
                paddingBottom: '24px',
                borderBottom: '1px solid rgba(255,255,255,0.1)'
            }}>
                <img
                    src={playlist.image}
                    alt={playlist.title}
                    style={{
                        width: '192px',
                        height: '192px',
                        borderRadius: '4px',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                        objectCover: 'cover'
                    }}
                />
                <div>
                    <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#fff' }}>PLAYLIST</span>
                    <h1 style={{ fontSize: '48px', fontWeight: 'extrabold', color: '#fff', margin: '8px 0 16px 0', lineHeight: 1 }}>{playlist.title}</h1>
                    <p style={{ color: 'var(--text-subdued)', margin: 0 }}>{playlist.description}</p>
                </div>
            </div>

            {/* Layout */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr',
                gap: '32px',
                alignItems: 'start'
            }} className="playlist-layout">
                {/* Track List */}
                <div style={{ flex: 1 }}>
                    <h2 style={{ fontSize: '22px', fontWeight: 'bold', color: '#fff', marginBottom: '16px' }}>Tracks</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {songs.map((song, index) => {
                            const isCurrent = currentTrack?.id === (song._id || song.id);
                            return (
                                <div
                                    key={song._id || song.id}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        padding: '12px 16px',
                                        borderRadius: '6px',
                                        backgroundColor: isCurrent ? 'rgba(255,255,255,0.06)' : 'transparent',
                                        cursor: 'pointer',
                                        transition: 'background-color 0.2s'
                                    }}
                                    className="track-row"
                                    onClick={() => handlePlay(song)}
                                >
                                    <span style={{ color: 'var(--text-subdued)', width: '32px', fontSize: '14px' }}>{index + 1}</span>
                                    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                                        <span style={{ color: isCurrent ? '#1db954' : '#fff', fontWeight: '500' }}>{song.title}</span>
                                        <span style={{ color: 'var(--text-subdued)', fontSize: '13px' }}>{song.artist}</span>
                                    </div>
                                    <span style={{ color: 'var(--text-subdued)', fontSize: '14px' }}>{formatDuration(song.duration)}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Song Cutter tool */}
                <div style={{
                    backgroundColor: '#181818',
                    padding: '24px',
                    borderRadius: '8px',
                    border: '1px solid #282828',
                    maxWidth: '450px'
                }}>
                    <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#fff', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Scissors size={20} /> Edit / Cut Track (FFmpeg)
                    </h3>
                    <form onSubmit={handleCutSong} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div>
                            <label style={{ display: 'block', color: 'var(--text-subdued)', marginBottom: '8px', fontSize: '12px', fontWeight: 'bold' }}>SELECT TRACK</label>
                            <select
                                value={selectedSongId}
                                onChange={(e) => setSelectedSongId(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '10px',
                                    borderRadius: '4px',
                                    border: '1px solid #404040',
                                    backgroundColor: '#121212',
                                    color: '#fff',
                                    outline: 'none'
                                }}
                                required
                            >
                                <option value="">-- Choose a Track --</option>
                                {songs.filter(s => s._id || s.id).map(song => (
                                    <option key={song._id || song.id} value={song._id || song.id}>
                                        {song.title} ({song.artist})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div style={{ display: 'flex', gap: '16px' }}>
                            <div style={{ flex: 1 }}>
                                <label style={{ display: 'block', color: 'var(--text-subdued)', marginBottom: '8px', fontSize: '12px', fontWeight: 'bold' }}>START TIME (S)</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.1"
                                    value={startTime}
                                    onChange={(e) => setStartTime(e.target.value)}
                                    style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #404040', backgroundColor: '#121212', color: '#fff', outline: 'none' }}
                                    required
                                />
                            </div>
                            <div style={{ flex: 1 }}>
                                <label style={{ display: 'block', color: 'var(--text-subdued)', marginBottom: '8px', fontSize: '12px', fontWeight: 'bold' }}>END TIME (S)</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.1"
                                    value={endTime}
                                    onChange={(e) => setEndTime(e.target.value)}
                                    style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #404040', backgroundColor: '#121212', color: '#fff', outline: 'none' }}
                                    required
                                />
                            </div>
                        </div>
                        <button
                            type="submit"
                            disabled={cutting || !selectedSongId}
                            style={{
                                padding: '12px',
                                borderRadius: '500px',
                                border: 'none',
                                backgroundColor: 'var(--brand-primary, #1db954)',
                                color: '#000',
                                fontWeight: 'bold',
                                cursor: (cutting || !selectedSongId) ? 'not-allowed' : 'pointer',
                                transition: 'transform 0.2s',
                                fontSize: '14px',
                                marginTop: '8px'
                            }}
                        >
                            {cutting ? 'Processing FFmpeg...' : 'Cut Song'}
                        </button>
                        {cutMessage && (
                            <p style={{
                                color: cutMessage.includes('successfully') ? '#1db954' : '#e91429',
                                fontSize: '14px',
                                textAlign: 'center',
                                marginTop: '8px',
                                margin: 0
                            }}>{cutMessage}</p>
                        )}
                    </form>
                </div>
            </div>

            <style>{`
                .track-row:hover {
                    background-color: rgba(255,255,255,0.08) !important;
                }
                @media (min-width: 900px) {
                    .playlist-layout {
                        grid-template-columns: 3fr 2fr !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default Playlist;
