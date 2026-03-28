import React, { useEffect, useRef, useState } from 'react';

export const DepthIndicator = () => {
  const barRef = useRef(null);
  const textRef = useRef(null);
  const [depth, setDepth] = useState(0);

  useEffect(() => {
    const updateDepth = (progress) => {
      // progress is 0 to 1
      const percentage = Math.round(progress * 100);
      setDepth(percentage);
      if (barRef.current) barRef.current.style.height = `${percentage}%`;
      if (textRef.current) textRef.current.innerText = `${percentage}% DEPTH`;
    };

    // 1. Listen for custom events (from SceneManager/GSAP)
    const handleDepthUpdate = (e) => {
      if (typeof e.detail === 'number') updateDepth(e.detail);
    };
    window.addEventListener('depthUpdate', handleDepthUpdate);

    // 2. Fallback to Lenis/Scroll if no custom event is coming through
    const handleScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollHeight <= 0) return;
      const scrollY = window.lenis ? window.lenis.scroll : window.scrollY;
      updateDepth(Math.min(1, Math.max(0, scrollY / scrollHeight)));
    };

    if (window.lenis) {
      window.lenis.on('scroll', handleScroll);
    } else {
      window.addEventListener('scroll', handleScroll, { passive: true });
    }

    return () => {
      window.removeEventListener('depthUpdate', handleDepthUpdate);
      if (window.lenis) window.lenis.off('scroll', handleScroll);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <div className="fixed right-4 md:right-8 top-1/2 -translate-y-1/2 z-[60] flex flex-col items-center gap-6">
      <div className="h-40 md:h-80 w-[2px] bg-white/10 rounded-full relative overflow-hidden backdrop-blur-sm">
        {/* Track bar */}
        <div 
          ref={barRef}
          className="absolute top-0 left-0 w-full bg-gradient-to-b from-blue-400 to-white transition-all duration-300 ease-out shadow-[0_0_10px_rgba(255,255,255,0.5)]"
          style={{ height: '0%' }}
        />
      </div>
      
      <div className="flex flex-col items-center gap-2">
        <span 
          ref={textRef}
          className="text-white/60 font-mono text-[9px] md:text-[11px] vertical-text tracking-[0.3em] uppercase whitespace-nowrap"
          style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
        >
          0% DEPTH
        </span>
      </div>

      <style>{`
        .vertical-text {
          transition: all 0.3s ease;
          text-shadow: 0 0 8px rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </div>
  );
};

