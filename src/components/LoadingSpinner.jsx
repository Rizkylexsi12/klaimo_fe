const SIZES = {
  sm: 24,
  md: 48,
  lg: 64,
  xl: 96,
};

export function LoadingSpinner({
  size = "md",
  fullScreen = false,
  label = "",
  className = "",
}) {
  const px = SIZES[size] || SIZES.md;
  const thickness = Math.max(3, Math.round(px * 0.14));

  const ringMask = `radial-gradient(farthest-side, transparent calc(100% - ${thickness}px), #000 calc(100% - ${thickness}px))`;

  const spinner = (
    <div
      className={`inline-flex flex-col items-center justify-center gap-3 ${className}`}
      role="status"
      aria-label={label || "Loading"}
    >
      <div className="relative" style={{ width: px, height: px }}>
        {/* Background track */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: "#e6ecfd",
            WebkitMask: ringMask,
            mask: ringMask,
          }}
        />

        {/* Rotating arc: solid blue head (leading, clockwise) fading into the tail behind it */}
        <div className="absolute inset-0 animate-spin">
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                "conic-gradient(from 0deg, rgba(58,128,246,0) 0deg, rgba(58,128,246,0.35) 120deg, #1d5fcb 270deg, rgba(29,95,203,0) 270deg)",
              WebkitMask: ringMask,
              mask: ringMask,
            }}
          />
          {/* Rounded cap at the head */}
          <div
            className="absolute rounded-full"
            style={{
              width: thickness,
              height: thickness,
              left: 0,
              top: "50%",
              marginTop: -thickness / 2,
              background: "#1d5fcb",
            }}
          />
        </div>
      </div>

      {label && (
        <p className="text-xs font-medium text-slate-500 animate-pulse">
          {label}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 bg-white/80 backdrop-blur-xs flex items-center justify-center">
        {spinner}
      </div>
    );
  }

  return spinner;
}

export default LoadingSpinner;
