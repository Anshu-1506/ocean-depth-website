import React, { useEffect, useRef, useState } from 'react';

export const OceanAudio = () => {
  const audioRef = useRef(null);
  const audioContextRef = useRef(null);
  const filterNodeRef = useRef(null);
  const gainNodeRef = useRef(null);
  const sourceNodeRef = useRef(null);
  
  const [isMuted, setIsMuted] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [depthProgress, setDepthProgress] = useState(0);

  // Initialize Web Audio API components
  const initAudioSystem = () => {
    if (audioContextRef.current) return;

    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContext();
      audioContextRef.current = ctx;

      // Create a gain node for master volume control (smoother than element.volume)
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      gainNodeRef.current = gainNode;

      // Create a low-pass filter for depth effect
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(20000, ctx.currentTime);
      filter.Q.setValueAtTime(0.7, ctx.currentTime);
      filterNodeRef.current = filter;

      // Connect source -> filter -> gain -> destination
      const source = ctx.createMediaElementSource(audioRef.current);
      source.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);
      sourceNodeRef.current = source;
    } catch (e) {
      console.error('Audio initialization error:', e);
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.loop = true;

    const updateFilter = () => {
      if (!filterNodeRef.current || !audioContextRef.current) return;
      
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollHeight <= 0) return;
      
      const scrollY = window.lenis ? window.lenis.scroll : window.scrollY;
      const progress = Math.min(1, Math.max(0, scrollY / scrollHeight));
      setDepthProgress(progress);

      // Logarithmic mapping for natural frequency shift
      const baseFreq = 20000;
      const minFreq = 450;
      const targetFreq = baseFreq * Math.pow(minFreq / baseFreq, progress);
      
      filterNodeRef.current.frequency.setTargetAtTime(targetFreq, audioContextRef.current.currentTime, 0.1);
    };

    const handleScroll = () => updateFilter();

    if (window.lenis) {
      window.lenis.on('scroll', handleScroll);
    } else {
      window.addEventListener('scroll', handleScroll, { passive: true });
    }

    const startAudio = async (e) => {
      if (hasStarted) return;

      // Crucial: Must be initialized within a user-initiated event handler
      initAudioSystem();
      
      const ctx = audioContextRef.current;
      if (ctx && ctx.state === 'suspended') {
        await ctx.resume();
      }

      try {
        await audio.play();
        setHasStarted(true);
        
        // Fade in via GainNode
        if (gainNodeRef.current) {
          gainNodeRef.current.gain.setTargetAtTime(0.4, ctx.currentTime, 0.5);
        }
        
        setTimeout(() => setIsVisible(true), 800);
        
        ['click', 'scroll', 'touchstart', 'keydown'].forEach(evt => 
          window.removeEventListener(evt, startAudio)
        );
      } catch (err) {
        console.warn('Audio play attempt blocked:', err);
      }
    };

    // Keep listeners until successfully started
    ['click', 'touchstart', 'keydown'].forEach(evt => 
      window.addEventListener(evt, startAudio)
    );
    // Note: scroll often isn't enough to unlock audio anymore, but keep as fallback
    window.addEventListener('scroll', startAudio);

    return () => {
      ['click', 'scroll', 'touchstart', 'keydown'].forEach(evt => 
        window.removeEventListener(evt, startAudio)
      );
      if (window.lenis) window.lenis.off('scroll', handleScroll);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [hasStarted]);

  const toggleMute = (e) => {
    e.stopPropagation();
    if (!gainNodeRef.current || !audioContextRef.current) return;

    const ctx = audioContextRef.current;
    if (isMuted) {
      gainNodeRef.current.gain.setTargetAtTime(0.4, ctx.currentTime, 0.2);
    } else {
      gainNodeRef.current.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
    }
    setIsMuted(!isMuted);
  };

  return (
    <>
      <audio 
        ref={audioRef} 
        src="/ocean-ambient.mp3" 
        preload="auto"
        loop
      />

      <div
        style={{
          position: 'fixed',
          bottom: '2.5rem',
          left: '2.5rem',
          zIndex: 100,
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
          pointerEvents: isVisible ? 'auto' : 'none',
        }}
      >
        <button
          onClick={toggleMute}
          aria-label={isMuted ? 'Enable Sound' : 'Disable Sound'}
          style={{
            background: 'rgba(5, 10, 20, 0.5)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '100px',
            padding: '12px 24px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
            outline: 'none',
          }}
          className="group hover:scale-105 active:scale-95"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '3px', height: '14px', width: '24px' }}>
            {[0.6, 1, 0.4, 0.8, 0.5].map((h, i) => (
              <div
                key={i}
                style={{
                  width: '2px',
                  height: isMuted ? '2px' : `${h * 100}%`,
                  background: isMuted ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 1)',
                  borderRadius: '1px',
                  transition: 'all 0.3s ease',
                  animation: !isMuted ? `audioBar 0.8s ease-in-out ${i * 0.1}s infinite alternate` : 'none',
                }}
              />
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <span style={{ 
              color: 'white', 
              fontSize: '11px', 
              fontWeight: '600', 
              letterSpacing: '0.12em', 
              textTransform: 'uppercase',
              opacity: isMuted ? 0.6 : 1
            }}>
              {isMuted ? 'Sound Off' : 'Sound On'}
            </span>
          </div>
        </button>
      </div>

      <style>{`
        @keyframes audioBar {
          from { transform: scaleY(0.4); }
          to { transform: scaleY(1.3); }
        }
      `}</style>
    </>
  );
};


