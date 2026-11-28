export default function AuroraBg({ scrollProgress = 0 }) {
  const scale = 1 + scrollProgress * 0.1;
  const translateY = -scrollProgress * 4;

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
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            `radial-gradient(ellipse at 18% ${22 + translateY}%, rgba(91, 33, 182, 0.28), transparent 42%), radial-gradient(ellipse at 82% 72%, rgba(49, 46, 129, 0.2), transparent 38%), radial-gradient(circle at 50% 25%, rgba(12, 8, 24, 0.2) 0%, rgba(6, 5, 12, 0.72) 100%)`,
          transform: `scale(${scale})`,
          transition: 'transform 0.1s linear',
          willChange: 'transform',
        }}
      />
    </div>
  );
}
