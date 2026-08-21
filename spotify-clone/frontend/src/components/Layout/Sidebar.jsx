import { House, MagnifyingGlass, Books, Plus, ArrowRight } from '@phosphor-icons/react';
import { NavLink } from 'react-router-dom';
import styles from './Sidebar.module.css';

const Sidebar = () => {
    return (
    <aside className={styles.sidebar}>
      <nav className={styles.navigation}>
        <div className={styles.navBlock}>
          <NavLink to="/" className={({ isActive }) => \`\${styles.navLink} \${isActive ? styles.active : ''}\`}>
            <House size={24} weight={({ isActive }) => isActive ? "fill" : "regular"} />
            <span>Home</span>
          </NavLink>
          <NavLink to="/search" className={({ isActive }) => \`\${styles.navLink} \${isActive ? styles.active : ''}\`}>
            <MagnifyingGlass size={24} weight={({ isActive }) => isActive ? "bold" : "regular"} />
            <span>Search</span>
          </NavLink>
        </div>
        
        <div className={styles.libraryBlock}>
          <div className={styles.libraryHeader}>
            <button className={styles.libraryBtn}>
              <Books size={24} weight="regular" />
              <span>Your Library</span>
            </button>
            <div className={styles.libraryActions}>
              <button className={styles.iconBtn}>
                <Plus size={20} />
              </button>
              <button className={styles.iconBtn}>
                <ArrowRight size={20} />
              </button>
            </div>
          </div>
          
          <div className={styles.playlists}>
            {/* Placeholder for playlists */}
            <div className={styles.playlistCard}>
              <div className={styles.playlistText}>
                <span className={styles.playlistTitle}>Create your first playlist</span>
                <span className={styles.playlistSubtitle}>It's easy, we'll help you</span>
              </div>
              <button className={styles.createBtn}>Create playlist</button>
            </div>
             <div className={styles.playlistCard}>
              <div className={styles.playlistText}>
                <span className={styles.playlistTitle}>Let's find some podcasts to follow</span>
                <span className={styles.playlistSubtitle}>We'll keep you updated on new episodes</span>
              </div>
              <button className={styles.createBtn}>Browse podcasts</button>
            </div>
          </div>
        </div>
      </nav >
    </aside >
  );
};

export default Sidebar;
