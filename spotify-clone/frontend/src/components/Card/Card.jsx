import { Play } from '@phosphor-icons/react';
import styles from './Card.module.css';

const Card = ({ title, description, image, onClick }) => {
    return (
        <div className={styles.card} onClick={onClick}>
            <div className={styles.imageWrapper}>
                <img src={image} alt={title} className={styles.image} />
                <button className={styles.playBtn}>
                    <Play size={24} weight="fill" />
                </button>
            </div>
            <div className={styles.content}>
                <h3 className={styles.title}>{title}</h3>
                <p className={styles.description}>{description}</p>
            </div>
        </div>
    );
};

export default Card;
