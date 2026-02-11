import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Heart, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

const TOTAL_PAGES = 15;
const IMAGES_COUNT = 14;

const FloatingHeart = ({ style }) => (
    <motion.div
        className="floating-heart"
        initial={{ y: '100vh', opacity: 0 }}
        animate={{
            y: '-10vh',
            opacity: [0, 0.6, 0.6, 0],
            x: Math.random() * 20 - 10 + 'px'
        }}
        transition={{
            duration: 5 + Math.random() * 5,
            repeat: Infinity,
            ease: "linear",
            delay: Math.random() * 5
        }}
        style={style}
    >
        <Heart fill="currentColor" size={20 + Math.random() * 20} />
    </motion.div>
);

const Sparkle = ({ style }) => (
    <motion.div
        className="sparkle"
        initial={{ scale: 0, opacity: 0 }}
        animate={{
            scale: [0, 1.2, 0],
            opacity: [0, 1, 0],
            rotate: [0, 180]
        }}
        transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: Math.random() * 2
        }}
        style={style}
    >
        <Sparkles size={16} />
    </motion.div>
);

const Page = ({ index, total, image, isFlipped, onFlip, currentPage }) => {
    // Determine strict z-index for Android stability
    // Flipped pages should be behind current page, but in reverse order
    // Non-flipped pages should be on top, with lower indices on top
    let zIndex = total - index;
    if (isFlipped) {
        zIndex = index;
    }

    // Random entry animation for each image page
    const animations = [
        { initial: { scale: 0.8, opacity: 0, y: 20 }, animate: { scale: 1, opacity: 1, y: 0 }, transition: { type: "spring", stiffness: 260, damping: 20 } },
        { initial: { x: -50, opacity: 0, rotate: -5 }, animate: { x: 0, opacity: 1, rotate: 0 }, transition: { duration: 0.6, ease: "easeOut" } },
        { initial: { scale: 1.2, opacity: 0 }, animate: { scale: 1, opacity: 1 }, transition: { duration: 0.8, ease: "backOut" } },
        { initial: { y: 100, opacity: 0 }, animate: { y: 0, opacity: 1 }, transition: { type: "spring", bounce: 0.4 } }
    ];

    const anim = animations[index % animations.length];

    return (
        <div
            className={`page ${isFlipped ? 'flipped' : ''}`}
            style={{
                zIndex: zIndex,
                // Ensure hidden pages don't block clicks
                pointerEvents: (index === currentPage || index === currentPage - 1) ? 'auto' : 'none'
            }}
            onClick={() => !isFlipped && index === currentPage && onFlip(index)}
        >
            <div className="page-content">
                {image ? (
                    <motion.div
                        className="image-container"
                        {...anim}
                        key={`img-${index}`}
                        style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
                    >
                        <div className="image-wrapper">
                            <img src={image} alt={`Page ${index}`} className="page-image" loading="lazy" />
                        </div>
                        <Sparkle style={{ top: '10%', left: '10%' }} />
                        <Sparkle style={{ top: '20%', right: '15%' }} />
                        <Sparkle style={{ bottom: '15%', left: '20%' }} />
                    </motion.div>
                ) : (
                    <div className="final-page">
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", bounce: 0.5, delay: 0.5 }}
                        >
                            <Heart className="huge-heart heart-pulse" fill="#FF4D6D" />
                        </motion.div>
                        <h1 className="ask-title">Will you be my Valentine?</h1>
                    </div>
                )}
            </div>
        </div>
    );
};

export default function App() {
    const [currentPage, setCurrentPage] = useState(1);
    const [flippedPages, setFlippedPages] = useState([]);
    const [noBtnPos, setNoBtnPos] = useState({ x: 0, y: 0 });
    const [noBtnText, setNoBtnText] = useState("No");
    const [isAccepted, setIsAccepted] = useState(false);
    const [hearts, setHearts] = useState([]);
    const containerRef = useRef(null);

    useEffect(() => {
        // Initialize some background hearts
        const newHearts = Array.from({ length: 15 }).map((_, i) => ({
            id: i,
            left: `${Math.random() * 100}%`,
            delay: Math.random() * 5
        }));
        setHearts(newHearts);
    }, []);

    const handleNext = () => {
        if (currentPage < TOTAL_PAGES) {
            setFlippedPages(prev => [...prev, currentPage]);
            setCurrentPage(prev => prev + 1);
        }
    };

    const handleBack = () => {
        if (currentPage > 1) {
            setFlippedPages(prev => prev.filter(p => p !== currentPage - 1));
            setCurrentPage(prev => prev - 1);
        }
    };

    const handleNoHover = () => {
        const randomX = Math.random() * 200 - 100;
        const randomY = Math.random() * 100 - 50;
        setNoBtnPos({ x: randomX, y: randomY });

        const texts = ["Nope! 😤", "Wrong button! 🙅‍♀️", "Try again! 💕", "Hehe no! 😜", "You wish! 💅"];
        setNoBtnText(texts[Math.floor(Math.random() * texts.length)]);
    };

    const handleAccept = () => {
        setIsAccepted(true);
        confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#FF4D6D', '#FFD1DC', '#FFF5E1', '#C9184A']
        });

        // Repeat confetti for drama
        setTimeout(() => {
            confetti({
                particleCount: 100,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: ['#FF4D6D', '#FFD1DC']
            });
            confetti({
                particleCount: 100,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: ['#FF4D6D', '#FFD1DC']
            });
        }, 500);
    };

    const handleTouchStartPos = useRef(null);
    const handleTouchEndPos = useRef(null);

    const onTouchStart = (e) => {
        handleTouchEndPos.current = null;
        handleTouchStartPos.current = e.targetTouches[0].clientX;
    };

    const onTouchMove = (e) => {
        handleTouchEndPos.current = e.targetTouches[0].clientX;
    };

    const onTouchEnd = () => {
        if (!handleTouchStartPos.current || !handleTouchEndPos.current) return;
        const distance = handleTouchStartPos.current - handleTouchEndPos.current;
        const isLeftSwipe = distance > 50;
        const isRightSwipe = distance < -50;

        if (isLeftSwipe) handleNext();
        if (isRightSwipe) handleBack();
    };

    return (
        <div className="app-container"
            ref={containerRef}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
        >
            {hearts.map(heart => (
                <FloatingHeart key={heart.id} style={{ left: heart.left }} />
            ))}

            <div className="book">
                {/* Render pages in reverse order so z-index works naturally */}
                {Array.from({ length: TOTAL_PAGES }).map((_, i) => {
                    const pageNum = i + 1;
                    const isFlipped = flippedPages.includes(pageNum);
                    const image = pageNum <= IMAGES_COUNT ? `/${pageNum}.png` : null;

                    return (
                        <Page
                            key={pageNum}
                            index={pageNum}
                            total={TOTAL_PAGES}
                            image={image}
                            isFlipped={isFlipped}
                            onFlip={handleNext}
                            currentPage={currentPage}
                        />
                    );
                })}

                {currentPage === TOTAL_PAGES && !isAccepted && (
                    <motion.div
                        className="buttons-row"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1, duration: 0.5 }}
                        style={{ position: 'absolute', bottom: '20%', zIndex: 1000 }}
                    >
                        <button className="btn-yes" onClick={handleAccept}>YES! 💕</button>
                        <motion.button
                            className="btn-no"
                            animate={{ x: noBtnPos.x, y: noBtnPos.y }}
                            onMouseEnter={handleNoHover}
                            onClick={handleNoHover} // For mobile taps
                        >
                            {noBtnText}
                        </motion.button>
                    </motion.div>
                )}
            </div>

            <div className="controls">
                <button className="btn-nav" onClick={handleBack} disabled={currentPage === 1 || isAccepted}>
                    <ChevronLeft /> Back
                </button>
                <span className="page-indicator">{currentPage} of {TOTAL_PAGES}</span>
                <button className="btn-nav" onClick={handleNext} disabled={currentPage === TOTAL_PAGES || isAccepted}>
                    Next <ChevronRight />
                </button>
            </div>

            <AnimatePresence>
                {isAccepted && (
                    <motion.div
                        className="celebration-overlay"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div
                            animate={{ y: [0, -20, 0] }}
                            transition={{ repeat: Infinity, duration: 2 }}
                        >
                            <Heart fill="#FF4D6D" size={100} className="heart-pulse" />
                        </motion.div>
                        <h2 className="celebration-message">Yay! I knew you'd say yes! 💕</h2>
                        <p style={{ fontSize: '1.5rem', marginTop: '10px' }}>I love you so much! 🥰</p>

                        {/* Some extra floating elements for the victory screen */}
                        {Array.from({ length: 20 }).map((_, i) => (
                            <FloatingHeart key={`win-${i}`} style={{ left: `${Math.random() * 100}%`, color: '#FF4D6D' }} />
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
