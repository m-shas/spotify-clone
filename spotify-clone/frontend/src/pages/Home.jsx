import Card from '../components/Card/Card';
import { useAudio } from '../context/AudioContext';
import styles from './Home.module.css';

const MOCK_PLAYLISTS = [
    { id: 1, title: "Top Hits 2024", description: "The hottest tracks right now.", image: "https://placehold.co/300x300/1e1e1e/FFF?text=Top+Hits" },
    { id: 2, title: "Chill Vibes", description: "Relax and unwind.", image: "https://placehold.co/300x300/2a2a2a/FFF?text=Chill" },
    { id: 3, title: "Coding Focus", description: "Deep work music for programmers.", image: "https://placehold.co/300x300/181818/FFF?text=Code" },
    { id: 4, title: "Gym Motivation", description: "Crush your workout.", image: "https://placehold.co/300x300/333/FFF?text=Gym" },
    { id: 5, title: "Indie Mix", description: "Best new indie tracks.", image: "https://placehold.co/300x300/444/FFF?text=Indie" },
    { id: 6, title: "Throwback", description: "Hits from the 2000s.", image: "https://placehold.co/300x300/555/FFF?text=2000s" },
];

const Home = () => {
    const { playTrack } = useAudio();

    const handlePlay = (item) => {
        // Add a dummy src for now if not present, using a free sample
        const trackWithSrc = {
            ...item,
            src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
        };
        playTrack(trackWithSrc);
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h1 className={styles.greeting}>Good afternoon</h1>
            </header>

            <section className={styles.section}>
                <div className={styles.sectionHeader}>
                    <h2 className={styles.sectionTitle}>Made for You</h2>
                    <button className={styles.showAll}>Show all</button>
                </div>
                <div className={styles.grid}>
                    {MOCK_PLAYLISTS.map((item) => (
                        <Card
                            key={item.id}
                            title={item.title}
                            description={item.description}
                            image={item.image}
                            onClick={() => handlePlay(item)}
                        />
                    ))}
                </div>
            </section>

            <section className={styles.section}>
                <div className={styles.sectionHeader}>
                    <h2 className={styles.sectionTitle}>Recently Played</h2>
                    <button className={styles.showAll}>Show all</button>
                </div>
                <div className={styles.grid}>
                    {MOCK_PLAYLISTS.slice(0, 4).map((item) => (
                        <Card
                            key={item.id + 'recent'}
                            title={item.title}
                            description={item.description}
                            image={item.image}
                            onClick={() => handlePlay(item)}
                        />
                    ))}
                </div>
            </section>
        </div>
    );
};

export default Home;
