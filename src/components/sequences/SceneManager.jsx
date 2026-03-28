import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import { ParticleOverlay } from '../webgl/ParticleSystem';
import { DepthIndicator } from '../layout/DepthIndicator';

gsap.registerPlugin(ScrollTrigger);

export const SceneManager = () => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const overlayRef = useRef(null);
  const imagesRef = useRef([]);
  const stRef = useRef(null);  
  const [imagesLoaded, setImagesLoaded] = useState(0);
  const [loadComplete, setLoadComplete] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const frameCount = 289;

  // Texts refs
  const textSurface = useRef(null);
  const textSunlight = useRef(null);
  const textTwilight = useRef(null);
  const textMidnight = useRef(null);
  const textAbyss = useRef(null);
  const textHadal = useRef(null);
  const ctaSection = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Load images
    const loadImages = () => {
      imagesRef.current = [];
      let loaded = 0;
      for (let i = 1; i <= frameCount; i++) {
        const img = new Image();
        const paddedIndex = i.toString().padStart(3, '0');
        img.src = `/hero/ezgif-frame-${paddedIndex}.jpg`;
        img.onload = () => {
          loaded++;
          if (loaded === 1) renderFrame(0);
          if (loaded === frameCount) setLoadComplete(true);
          setImagesLoaded(Math.floor((loaded / frameCount) * 100));
        };
        imagesRef.current.push(img);
      }
    };

    const renderFrame = (index) => {
      if (imagesRef.current[index] && imagesRef.current[index].complete) {
        const img = imagesRef.current[index];
        const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
        const x = (canvas.width / 2) - (img.width / 2) * scale;
        const y = (canvas.height / 2) - (img.height / 2) * scale;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
      }
    };

    loadImages();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      renderFrame(playhead ? playhead.frame : 0);
    };
    window.addEventListener('resize', handleResize);

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: "+=1200%",
        scrub: true,
        pin: true,
        onUpdate: (self) => {
          // SYNC DEPTH INDICATOR
          window.dispatchEvent(new CustomEvent('depthUpdate', { detail: self.progress }));
        },
        onRefresh: (self) => { stRef.current = self; },
      }
    });

    stRef.current = tl.scrollTrigger;
    const playhead = { frame: 0 };

    tl.to(playhead, {
      frame: frameCount - 1,
      snap: "frame",
      ease: "none",
      duration: 1,
      onUpdate: () => renderFrame(playhead.frame)
    }, 0);

    tl.fromTo(overlayRef.current,
      { opacity: 0 },
      { opacity: 0.3, ease: "none", duration: 1 },
      0
    );

    const ranges = [
      { ref: textSurface, start: 0, end: 0.15 },
      { ref: textSunlight, start: 0.15, end: 0.30 },
      { ref: textTwilight, start: 0.30, end: 0.50 },
      { ref: textMidnight, start: 0.50, end: 0.70 },
      { ref: textAbyss, start: 0.70, end: 0.85 },
      { ref: textHadal, start: 0.85, end: 0.95 },
      { ref: ctaSection, start: 0.95, end: 1.0, keepVisible: true },
    ];

    ranges.forEach(({ ref, start, end, keepVisible }) => {
      const duration = end - start;
      const fadeInEnd = start + duration * 0.2;
      const fadeOutStart = end - duration * 0.2;

      gsap.set(ref.current, { opacity: 0, y: 50 });
      tl.to(ref.current, { opacity: 1, y: 0, ease: "power2.out", duration: fadeInEnd - start }, start);

      if (!keepVisible) {
        tl.to(ref.current, { opacity: 0, y: -50, ease: "power2.in", duration: end - fadeOutStart }, fadeOutStart);
      }
    });

    return () => {
      window.removeEventListener('resize', handleResize);
      tl.kill();
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, []);

  const handleStart = () => {
    setHasStarted(true);
    // OceanAudio will catch this click and unlock sound
    gsap.to('.loading-overlay', { 
      opacity: 0, 
      duration: 1.5, 
      ease: "power2.inOut",
      onComplete: () => { 
        document.querySelector('.loading-overlay').style.display = 'none'; 
      } 
    });
  };

  return (
    <main className="bg-black text-white relative">
      <div className="loading-overlay fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center transition-opacity duration-1000">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center w-full px-6">
          {!loadComplete ? (
            <>
              <h2 className="text-xl md:text-3xl font-serif tracking-[0.3em] text-white/40 mb-8 uppercase animate-pulse">
                Preparing Descent
              </h2>
              <div className="w-64 h-[1px] bg-white/10 mx-auto rounded-full overflow-hidden">
                <div 
                  className="h-full bg-white transition-all duration-300" 
                  style={{ width: `${imagesLoaded}%` }} 
                />
              </div>
              <p className="mt-4 text-[10px] font-mono text-white/30 tracking-widest">{imagesLoaded}% COMPLETED</p>
            </>
          ) : (
            <div className="flex flex-col items-center animate-in fade-in zoom-in duration-700">
              <h1 className="text-4xl md:text-7xl font-serif mb-12 tracking-tight">INTO THE DEPTHS</h1>
              <button
                onClick={handleStart}
                className="group relative px-12 py-5 overflow-hidden border border-white/20 transition-all hover:border-white/60"
              >
                <div className="absolute inset-0 bg-white/0 group-hover:bg-white/5 transition-colors" />
                <span className="relative text-sm md:text-base font-serif tracking-[0.4em] uppercase">Start Journey</span>
              </button>
              <p className="mt-8 text-white/40 text-[10px] tracking-[0.2em] uppercase font-mono italic">Headphones Recommended</p>
            </div>
          )}
        </div>
      </div>

      <ParticleOverlay />
      <DepthIndicator />

      <section ref={containerRef} className="relative h-screen w-full overflow-hidden bg-black">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 z-0 w-full h-full object-cover origin-center"
        />

        <div ref={overlayRef} className="absolute inset-0 bg-black z-10 opacity-0 pointer-events-none mix-blend-multiply" />

        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-6" style={{ pointerEvents: 'none' }}>
          <div ref={textSurface} className="absolute text-center max-w-4xl tracking-wide">
            <h2 className="text-4xl md:text-6xl font-serif mb-4 drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)]">The ocean feels calm...</h2>
            <p className="text-lg md:text-2xl font-sans text-white/90 uppercase drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">Light dances above you.</p>
          </div>

          <div ref={textSunlight} className="absolute text-center max-w-4xl">
            <h2 className="text-4xl md:text-6xl font-serif drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)]">Life thrives where light exists.</h2>
          </div>

          <div ref={textTwilight} className="absolute text-center max-w-4xl">
            <h2 className="text-4xl md:text-6xl font-serif drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)]">Light begins to disappear...</h2>
          </div>

          <div ref={textMidnight} className="absolute text-center max-w-4xl">
            <h2 className="text-4xl md:text-6xl font-serif drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)]">Darkness takes over.</h2>
          </div>

          <div ref={textAbyss} className="absolute text-center max-w-4xl">
            <h2 className="text-4xl md:text-6xl font-serif drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)]">Silence surrounds you.</h2>
          </div>

          <div ref={textHadal} className="absolute text-center max-w-4xl">
            <h2 className="text-4xl md:text-6xl font-serif mb-4 drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)]">You were never meant to be here.</h2>
          </div>
          <div ref={ctaSection} className="absolute text-center max-w-4xl flex flex-col items-center justify-center" style={{ pointerEvents: 'auto', zIndex: 50 }}>
            <h2 className="text-4xl md:text-6xl font-serif text-white mb-8 drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)]">Ready to surface?</h2>
            <button
              onClick={() => {
                const st = stRef.current || ScrollTrigger.getAll()[0];
                if (st) st.scroll(st.start);
                if (window.lenis) window.lenis.scrollTo(0, { immediate: true, force: true });
              }}
              style={{ cursor: 'pointer', pointerEvents: 'auto', position: 'relative', zIndex: 51 }}
              className="px-8 py-4 border border-white/40 bg-zinc-900/40 text-white uppercase tracking-widest hover:bg-white hover:text-black transition-all duration-300 backdrop-blur-md"
            >
              Return to Surface
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};

