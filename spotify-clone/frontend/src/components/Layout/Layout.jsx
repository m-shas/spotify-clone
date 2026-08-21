import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Player from '../Player/Player';
import styles from './Layout.module.css';

const Layout = () => {
    return (
        <div className={styles.container}>
            <div className={styles.sidebarWrapper}>
                <Sidebar />
            </div>
            <main className={styles.mainView}>
                <Outlet />
            </main>
            <footer className={styles.playerBar}>
                <Player />
            </footer>
        </div>
    );
};

export default Layout;
