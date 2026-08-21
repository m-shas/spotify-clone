import { useState, useEffect } from 'react';
import Card from '../components/Card/Card';
import { useAudio } from '../context/AudioContext';
import { MagnifyingGlass } from '@phosphor-icons/react';

const Search = () => {
    const [query, setQuery] = useState('');
    const [allSongs, setAllSongs] = useState([]);
    const [filteredSongs, setFilteredSongs] = useState([]);
    const { playTrack } = useAudio();

    useEffect(() => {
        // Fetch all songs from the backend
        fetch('http://localhost:5000/api/songs')
            .then(res => {
                if (!res.ok) throw new Error('Failed to fetch songs');
                return res.json();
            })
            .then(data => {
                setAllSongs(data);
                setFilteredSongs(data);
            })
            .catch(err => {
                console.error(err);
                // Fallback dummy songs if backend is down or empty
                const dummySongs = [
                    { id: '1', title: 'Top Hits Song', artist: 'Popular Artist', duration: 180, src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', image: 'https://placehold.co/300x300/1e1e1e/FFF?text=Hits' },
                    { id: '2', title: 'Coding Chill', artist: 'Focus Master', duration: 210, src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', image: 'https://placehold.co/300x300/2a2a2a/FFF?text=Chill' },
                    { id: '3', title: 'Power Gym', artist: 'Workout Legends', duration: 150, src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', image: 'https://placehold.co/300x300/333/FFF?text=Gym' }
                ];
                setAllSongs(dummySongs);
                setFilteredSongs(dummySongs);
            });
    }, []);

    useEffect(() => {
        if (!query.trim()) {
            setFilteredSongs(allSongs);
            return;
        }
        const filtered = allSongs.filter(song =>
            song.title.toLowerCase().includes(query.toLowerCase()) ||
            song.artist.toLowerCase().includes(query.toLowerCase())
        );
        setFilteredSongs(filtered);
    }, [query, allSongs]);

    const handlePlay = (song) => {
        // Build correct track object for AudioContext
        const track = {
            id: song.id || song._id,
            title: song.title,
            description: song.artist,
            src: song.src || `http://localhost:5000/${song.filePath}`,
            image: song.image || 'https://placehold.co/300x300/222/FFF?text=Music'
        };
        playTrack(track);
    };

    return (
        <div style={{
            padding: '24px',
            backgroundColor: 'var(--background-elevated-base)',
            height: '100%',
            borderRadius: '8px',
            overflowY: 'auto'
        }}>
            <div style={{ marginBottom: '24px', position: 'relative', maxWidth: '400px' }}>
                <MagnifyingGlass 
                    size={20} 
                    style={{
                        position: 'absolute',
                        left: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: 'var(--text-subdued)'
                    }} 
                />
                <input
                    type="text"
                    placeholder="What do you want to play?"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    style={{
                        width: '100%',
                        padding: '12px 12px 12px 40px',
                        borderRadius: '500px',
                        border: 'none',
                        backgroundColor: '#242424',
                        color: '#fff',
                        outline: 'none',
                        fontSize: '14px',
                    }}
                />
            </div>

            <h2 style={{ fontSize: '24px', marginBottom: '16px', color: '#fff' }}>Search Results</h2>
            
            {filteredSongs.length > 0 ? (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                    gap: '16px'
                }}>
                    {filteredSongs.map((song) => (
                        <Card
                            key={song.id || song._id}
                            title={song.title}
                            description={song.artist}
                            image={song.image || 'https://placehold.co/300x300/222/FFF?text=Music'}
                            onClick={() => handlePlay(song)}
                        />
                    ))}
                </div>
            ) : (
                <div style={{
                    padding: '40px 0',
                    textAlign: 'center',
                    color: 'var(--text-subdued)'
                }}>
                    <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#fff', marginBottom: '8px' }}>
                        No results found for "{query}"
                    </p>
                    <p style={{ fontSize: '14px' }}>
                        Please make sure your words are spelled correctly, or try fewer or different keywords.
                    </p>
                </div>
            )}
        </div>
    );
};

export default Search;
