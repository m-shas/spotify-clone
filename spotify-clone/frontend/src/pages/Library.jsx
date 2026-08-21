import { useState, useEffect } from 'react';
import { useAudio } from '../context/AudioContext';
import { PlayCircle, PauseCircle, UploadSimple, MusicNotes } from '@phosphor-icons/react';

const Library = () => {
    const [songs, setSongs] = useState([]);
    const [title, setTitle] = useState('');
    const [artist, setArtist] = useState('');
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState('');
    const { currentTrack, isPlaying, playTrack, togglePlay } = useAudio();

    const fetchSongs = () => {
        fetch('http://localhost:5000/api/songs')
            .then(res => {
                if (!res.ok) throw new Error('Failed to fetch songs');
                return res.json();
            })
            .then(data => setSongs(data))
            .catch(err => {
                console.error(err);
                // Fallback dummy songs
                setSongs([
                    { _id: '1', title: 'Top Hits Song', artist: 'Popular Artist', duration: 180, src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', image: 'https://placehold.co/300x300/1e1e1e/FFF?text=Hits' }
                ]);
            });
    };

    useEffect(() => {
        fetchSongs();
    }, []);

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!title || !artist || !file) {
            setMessage('Please fill all fields and select a file.');
            return;
        }

        setUploading(true);
        setMessage('');

        const formData = new FormData();
        formData.append('title', title);
        formData.append('artist', artist);
        formData.append('file', file);

        try {
            const res = await fetch('http://localhost:5000/api/songs/upload', {
                method: 'POST',
                body: formData
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || 'Failed to upload song');
            }

            setMessage('Song uploaded successfully! 🎉');
            setTitle('');
            setArtist('');
            setFile(null);
            // Reset file input value
            const fileInput = document.getElementById('audio-file-input');
            if (fileInput) fileInput.value = '';
            
            fetchSongs();
        } catch (err) {
            console.error(err);
            setMessage(err.message || 'An error occurred during upload.');
        } finally {
            setUploading(false);
        }
    };

    const handlePlay = (song) => {
        const track = {
            id: song._id || song.id,
            title: song.title,
            description: song.artist,
            src: song.src || `http://localhost:5000/${song.filePath}`,
            image: song.image || 'https://placehold.co/56x56/222/FFF?text=Music'
        };

        if (currentTrack?.id === track.id) {
            togglePlay();
        } else {
            playTrack(track);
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
            <div>
                <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#fff', marginBottom: '16px' }}>Your Library</h1>
                <p style={{ color: 'var(--text-subdued)' }}>Manage and play your uploaded tracks.</p>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr',
                gap: '32px',
                alignItems: 'start'
            }} className="library-layout">
                {/* Upload Form */}
                <div style={{
                    backgroundColor: '#181818',
                    padding: '24px',
                    borderRadius: '8px',
                    border: '1px solid #282828',
                    maxWidth: '500px'
                }}>
                    <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#fff', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <UploadSimple size={20} /> Upload New Track
                    </h2>
                    <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div>
                            <label style={{ display: 'block', color: 'var(--text-subdued)', marginBottom: '8px', fontSize: '12px', fontWeight: 'bold' }}>TITLE</label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #404040', backgroundColor: '#121212', color: '#fff', outline: 'none' }}
                                placeholder="Track Title"
                                required
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', color: 'var(--text-subdued)', marginBottom: '8px', fontSize: '12px', fontWeight: 'bold' }}>ARTIST</label>
                            <input
                                type="text"
                                value={artist}
                                onChange={(e) => setArtist(e.target.value)}
                                style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #404040', backgroundColor: '#121212', color: '#fff', outline: 'none' }}
                                placeholder="Artist Name"
                                required
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', color: 'var(--text-subdued)', marginBottom: '8px', fontSize: '12px', fontWeight: 'bold' }}>AUDIO FILE</label>
                            <input
                                id="audio-file-input"
                                type="file"
                                accept="audio/*"
                                onChange={handleFileChange}
                                style={{ color: 'var(--text-subdued)', fontSize: '14px' }}
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={uploading}
                            style={{
                                padding: '12px',
                                borderRadius: '500px',
                                border: 'none',
                                backgroundColor: 'var(--brand-primary, #1db954)',
                                color: '#000',
                                fontWeight: 'bold',
                                cursor: uploading ? 'not-allowed' : 'pointer',
                                transition: 'transform 0.2s',
                                fontSize: '14px'
                            }}
                        >
                            {uploading ? 'Uploading...' : 'Upload'}
                        </button>
                        {message && (
                            <p style={{
                                color: message.includes('successfully') ? '#1db954' : '#e91429',
                                fontSize: '14px',
                                marginTop: '8px',
                                textAlign: 'center'
                            }}>{message}</p>
                        )}
                    </form>
                </div>

                {/* Track List */}
                <div style={{ flex: 1 }}>
                    <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#fff', marginBottom: '16px' }}>Your Tracks</h2>
                    
                    {songs.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {songs.map((song, index) => {
                                const isCurrent = currentTrack?.id === (song._id || song.id);
                                return (
                                    <div
                                        key={song._id || song.id}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'between',
                                            padding: '12px 16px',
                                            borderRadius: '6px',
                                            backgroundColor: isCurrent ? 'rgba(255,255,255,0.06)' : 'transparent',
                                            cursor: 'pointer',
                                            transition: 'background-color 0.2s'
                                        }}
                                        className="track-row"
                                        onClick={() => handlePlay(song)}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1 }}>
                                            <span style={{ color: 'var(--text-subdued)', width: '20px', textAlign: 'right' }}>{index + 1}</span>
                                            <div style={{
                                                width: '40px',
                                                height: '40px',
                                                borderRadius: '4px',
                                                backgroundColor: '#282828',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                position: 'relative'
                                            }}>
                                                {isCurrent && isPlaying ? (
                                                    <PauseCircle size={24} style={{ color: '#1db954' }} />
                                                ) : (
                                                    <PlayCircle size={24} style={{ color: '#fff' }} />
                                                )}
                                            </div>
                                            <div>
                                                <p style={{ color: isCurrent ? '#1db954' : '#fff', fontWeight: '500', margin: 0 }}>{song.title}</p>
                                                <p style={{ color: 'var(--text-subdued)', margin: 0, fontSize: '13px' }}>{song.artist}</p>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                                            <span style={{ color: 'var(--text-subdued)', fontSize: '14px' }}>
                                                {formatDuration(song.duration)}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div style={{
                            padding: '40px',
                            backgroundColor: '#181818',
                            borderRadius: '8px',
                            textAlign: 'center',
                            color: 'var(--text-subdued)',
                            border: '1px dashed #282828'
                        }}>
                            <MusicNotes size={48} style={{ marginBottom: '16px', color: 'var(--text-subdued)' }} />
                            <p style={{ fontSize: '16px', fontWeight: 'bold', color: '#fff', marginBottom: '8px' }}>No songs uploaded yet</p>
                            <p style={{ fontSize: '14px' }}>Upload your first song using the form on the left!</p>
                        </div>
                    )}
                </div>
            </div>
            
            <style>{`
                .track-row:hover {
                    background-color: rgba(255,255,255,0.08) !important;
                }
                @media (min-width: 900px) {
                    .library-layout {
                        grid-template-columns: 2fr 3fr !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default Library;
