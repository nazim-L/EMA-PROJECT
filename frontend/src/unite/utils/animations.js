import { motion } from 'framer-motion';

/**
 * Standard professional animations for the enterprise dashboard
 */
export const fadeIn = (i = 0) => ({
    hidden: { opacity: 0, y: 10 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            delay: i * 0.1,
            duration: 0.4,
            ease: [0.25, 0.1, 0.25, 1],
        },
    },
});

export const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
};

export const hoverScale = {
    whileHover: { scale: 1.02, transition: { duration: 0.2 } },
    whileTap: { scale: 0.98 },
};

export const slideUp = (delay = 0) => ({
    hidden: { opacity: 0, y: 30 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            delay,
            duration: 0.6,
            ease: [0.22, 1, 0.36, 1],
        },
    },
});
