import { useEffect, useRef } from 'react';

/**
 * Lightweight golden spark trail & click starburst accompanying the custom
 * Harry Potter wand CSS cursor. Disabled automatically on touch devices and
 * when prefers-reduced-motion: reduce is active.
 */
export default function WandCursor() {
  const layerRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;

    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canHover || reducedMotion) return undefined;

    const layer = layerRef.current;
    if (!layer) return undefined;

    let lastSpawn = 0;

    function spawnSpark(x, y, { burst = false } = {}) {
      const spark = document.createElement('span');
      spark.className = burst ? 'wand-spark wand-spark--burst' : 'wand-spark';
      const size = burst ? 5 + Math.random() * 5 : 3 + Math.random() * 3.5;
      const angle = Math.random() * Math.PI * 2;
      const dist = burst ? 18 + Math.random() * 32 : 4 + Math.random() * 14;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist + (burst ? 0 : 8);

      spark.style.left = `${x}px`;
      spark.style.top = `${y}px`;
      spark.style.width = `${size}px`;
      spark.style.height = `${size}px`;
      spark.style.setProperty('--dx', `${dx}px`);
      spark.style.setProperty('--dy', `${dy}px`);

      layer.appendChild(spark);
      window.setTimeout(() => spark.remove(), burst ? 620 : 520);
    }

    function handleMove(e) {
      const now = performance.now();
      if (now - lastSpawn < 42) return;
      lastSpawn = now;
      spawnSpark(e.clientX, e.clientY);
    }

    function handleClick(e) {
      const count = 7;
      for (let i = 0; i < count; i += 1) {
        spawnSpark(e.clientX, e.clientY, { burst: true });
      }
    }

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleClick, { passive: true });

    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleClick);
    };
  }, []);

  return <div ref={layerRef} className="wand-spark-layer" aria-hidden="true" />;
}
