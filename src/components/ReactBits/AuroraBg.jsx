import { useEffect, useRef } from 'react';

export default function AuroraBg({ scrollProgress = 0 }) {
  const videoRef = useRef(null);
  const scale = 1 + scrollProgress * 0.1;
  const translateY = -scrollProgress * 4;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    const playVideo = () => {
      if (document.visibilityState === 'visible') {
        video.play().catch(() => {});
      }
    };

    video.addEventListener('canplay', playVideo);
    document.addEventListener('visibilitychange', playVideo);
    playVideo();

    return () => {
      video.removeEventListener('canplay', playVideo);
      document.removeEventListener('visibilitychange', playVideo);
    };
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        background: '#06040d',
      }}
    >
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        defaultMuted
        playsInline
        preload="auto"
        poster={`${import.meta.env.BASE_URL}bg/purple-desert.jpg`}
        aria-hidden="true"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.88,
          filter: 'brightness(1.25) saturate(1.12)',
          transform: `scale(${scale}) translate3d(0, ${translateY}%, 0)`,
          transition: 'transform 0.1s linear',
          willChange: 'transform',
        }}
      >
        <source src={`${import.meta.env.BASE_URL}bg/purple-desert.mp4`} type="video/mp4" />
      </video>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(6, 4, 13, 0.28), rgba(6, 4, 13, 0.46)), radial-gradient(circle at 50% 25%, rgba(12, 8, 24, 0.03) 0%, rgba(6, 5, 12, 0.22) 100%)',
          transform: `scale(${scale})`,
          transition: 'transform 0.1s linear',
          willChange: 'transform',
        }}
      />
    </div>
  );
}
