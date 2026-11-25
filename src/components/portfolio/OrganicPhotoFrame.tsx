import React, { useRef, useState } from 'react';
import { User } from 'lucide-react';

interface OrganicPhotoFrameProps {
  src: string;
  alt: string;
  name: string;
}

export const OrganicPhotoFrame: React.FC<OrganicPhotoFrameProps> = ({ src, alt, name }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [imgError, setImgError] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rotateY = (px - 0.5) * 16; // -8deg to +8deg
    const rotateX = (0.5 - py) * 16; // +8deg to -8deg

    setTilt({
      rotateX,
      rotateY,
      glareX: px * 100,
      glareY: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, active: false });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative mx-auto flex w-full max-w-[360px] items-center justify-center py-4 select-none sm:max-w-[400px]"
      style={{ perspective: '1000px' }}
    >
      {/* Floating wrapper */}
      <div
        className="animate-blob-float relative w-full"
        style={{
          transformStyle: 'preserve-3d',
        }}
      >
        {/* 3D Tilt wrapper */}
        <div
          className="relative aspect-[4/4.3] w-full transition-transform duration-200 ease-out will-change-transform"
          style={{
            transform: `rotateX(${tilt.rotateX.toFixed(2)}deg) rotateY(${tilt.rotateY.toFixed(2)}deg) scale(${tilt.active ? 1.025 : 1})`,
          }}
        >
          {/* Ambient outer glow matching organic contour */}
          <div
            aria-hidden="true"
            className="animate-blob-morph pointer-events-none absolute -inset-3 opacity-60 blur-2xl transition-opacity duration-300"
            style={{
              background:
                'radial-gradient(circle at 35% 30%, rgba(45, 212, 191, 0.42), rgba(56, 189, 248, 0.22) 55%, rgba(6, 19, 29, 0) 78%)',
              opacity: tilt.active ? 0.85 : 0.58,
            }}
          />

          {/* Offset secondary wireframe contour for asymmetrical editorial depth */}
          <div
            aria-hidden="true"
            className="animate-blob-morph pointer-events-none absolute inset-0 translate-x-2.5 translate-y-2.5 border border-[#2DD4BF]/30"
          />

          {/* Glowing gradient rim frame */}
          <div
            className="animate-blob-morph relative h-full w-full p-[3px] shadow-[0_0_45px_rgba(45,212,191,0.22)]"
            style={{
              background:
                'linear-gradient(135deg, rgba(45, 212, 191, 0.85) 0%, rgba(56, 189, 248, 0.45) 50%, rgba(45, 212, 191, 0.2) 100%)',
            }}
          >
            {/* Inner photo container */}
            <div className="animate-blob-morph relative h-full w-full overflow-hidden bg-[#0A2030]">
              {!imgError ? (
                <img
                  src={src}
                  alt={alt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover object-[50%_18%] transition-transform duration-300 ease-out"
                  style={{
                    transform: tilt.active ? 'scale(1.04)' : 'scale(1)',
                  }}
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0D2A3D] to-[#071824] p-6 text-center">
                  <User className="h-14 w-14 text-[#2DD4BF]/70" />
                  <p className="mt-3 font-display text-base font-semibold text-white">{name}</p>
                  <p className="mt-1 text-xs text-[#8AA9BA]">Portrait preview</p>
                </div>
              )}

              {/* Subtle specular highlight responding to hover tilt */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-200"
                style={{
                  opacity: tilt.active ? 0.28 : 0,
                  background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255, 255, 255, 0.55), transparent 55%)`,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
