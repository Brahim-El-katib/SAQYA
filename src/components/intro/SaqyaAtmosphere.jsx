import { useEffect, useRef } from 'react';

export default function SaqyaAtmosphere({ isSceneOneActive = false, reducedMotion = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let width = 0;
    let height = 0;
    let phase = 0;

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    // Deeply relaxing, soothing organic harmonic waves
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Soothing deep oasis ambient background gradient
      const bgGrad = ctx.createRadialGradient(
        width / 2,
        height * 0.46,
        width * 0.08,
        width / 2,
        height * 0.5,
        width * 0.75
      );
      bgGrad.addColorStop(0, '#173022');
      bgGrad.addColorStop(0.45, '#112218');
      bgGrad.addColorStop(1, '#0a140f');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Gentle, calm breathing speed (comfortable and soothing to the eyes)
      phase += 0.007;

      // 4 layered gentle organic fluid waves
      const waves = [
        {
          baseY: height * 0.62,
          amplitude: height * 0.055,
          frequency: 0.0018,
          speed: phase * 0.85,
          colorStops: [
            { pos: 0, color: 'rgba(62, 114, 87, 0.22)' },
            { pos: 0.5, color: 'rgba(36, 76, 57, 0.16)' },
            { pos: 1, color: 'rgba(10, 20, 15, 0.0)' },
          ],
        },
        {
          baseY: height * 0.54,
          amplitude: height * 0.075,
          frequency: 0.0015,
          speed: phase * -0.7,
          colorStops: [
            { pos: 0, color: 'rgba(105, 168, 183, 0.22)' },
            { pos: 0.55, color: 'rgba(80, 142, 156, 0.12)' },
            { pos: 1, color: 'rgba(17, 34, 24, 0.0)' },
          ],
        },
        {
          baseY: height * 0.46,
          amplitude: height * 0.05,
          frequency: 0.0022,
          speed: phase * 1.05,
          colorStops: [
            { pos: 0, color: 'rgba(128, 185, 147, 0.25)' },
            { pos: 0.6, color: 'rgba(90, 150, 110, 0.14)' },
            { pos: 1, color: 'rgba(10, 20, 15, 0.0)' },
          ],
        },
        {
          baseY: height * 0.38,
          amplitude: height * 0.038,
          frequency: 0.0028,
          speed: phase * -0.6,
          colorStops: [
            { pos: 0, color: 'rgba(142, 203, 162, 0.16)' },
            { pos: 0.5, color: 'rgba(109, 153, 118, 0.10)' },
            { pos: 1, color: 'rgba(10, 20, 15, 0.0)' },
          ],
        },
      ];

      waves.forEach((wave) => {
        ctx.beginPath();
        ctx.moveTo(0, height);

        for (let x = 0; x <= width; x += 6) {
          const y =
            wave.baseY +
            Math.sin(x * wave.frequency + wave.speed) * wave.amplitude +
            Math.cos(x * wave.frequency * 0.55 + wave.speed * 0.75) * (wave.amplitude * 0.35);

          ctx.lineTo(x, y);
        }

        ctx.lineTo(width, height);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, wave.baseY - wave.amplitude, 0, height);
        wave.colorStops.forEach((stop) => {
          grad.addColorStop(stop.pos, stop.color);
        });

        ctx.fillStyle = grad;
        ctx.fill();
      });

      // Soft serene central light aura
      const aura = ctx.createRadialGradient(
        width / 2,
        height * 0.48,
        0,
        width / 2,
        height * 0.48,
        width * 0.42
      );
      aura.addColorStop(0, 'rgba(128, 185, 147, 0.14)');
      aura.addColorStop(0.5, 'rgba(105, 168, 183, 0.06)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [reducedMotion]);

  return (
    <div className="saqya-atmosphere">
      {/* Dynamic continuous animated fluid canvas */}
      <canvas ref={canvasRef} className="saqya-atmosphere__canvas" />

      {/* Scene 01 Opening Light Awakening */}
      <div
        className={`saqya-atmosphere__light-sweep ${
          isSceneOneActive ? 'saqya-atmosphere__light-sweep--active' : ''
        }`}
        aria-hidden="true"
      />
    </div>
  );
}
