/**
 * CampusHire custom brand mark — a graduation mortarboard crowning
 * a three-wing college campus skyline with an arched central hall.
 */
export function CampusHireMark({ size = 22, className = "", ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {/* Graduation hat (mortarboard + crown) crowning the campus */}
      <path d="M16 3.4L28.2 8.7L16 14L3.8 8.7L16 3.4Z" fill="currentColor" />
      <path
        d="M10.4 12.1L16 14.55L21.6 12.1V14.6C20 15.6 18.1 16.1 16 16.1C13.9 16.1 12 15.6 10.4 14.6V12.1Z"
        fill="currentColor"
      />
      {/* Tassel */}
      <path
        d="M26 9.6V14.6"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
      <circle cx="26" cy="15.7" r="1.25" fill="currentColor" />

      {/* Left college wing with cutout windows */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4.2 20.2H9.9V27.4H4.2V20.2ZM6.1 21.8H8V23.4H6.1V21.8ZM6.1 24.6H8V26.2H6.1V24.6Z"
        fill="currentColor"
      />

      {/* Central college hall with gable pediment, windows & arched doorway */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.9 18.8L16 16.9L21.1 18.8V27.4H10.9V18.8ZM12.7 19.9H14.5V21.6H12.7V19.9ZM17.5 19.9H19.3V21.6H17.5V19.9ZM14.35 27.4V24.3C14.35 23.39 15.09 22.65 16 22.65C16.91 22.65 17.65 23.39 17.65 24.3V27.4H14.35Z"
        fill="currentColor"
      />

      {/* Right college wing with cutout windows */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M22.1 20.2H27.8V27.4H22.1V20.2ZM24 21.8H25.9V23.4H24V21.8ZM24 24.6H25.9V26.2H24V24.6Z"
        fill="currentColor"
      />

      {/* Campus plinth / steps */}
      <rect x="3" y="27.3" width="26" height="1.6" rx="0.8" fill="currentColor" />
    </svg>
  );
}

const BADGE_SIZES = {
  sm: { box: "h-6 w-6 rounded-md", icon: 16 },
  md: { box: "h-8 w-8 rounded-lg", icon: 22 },
  lg: { box: "h-10 w-10 rounded-xl", icon: 26 },
};

export function BrandBadge({ size = "md", className = "" }) {
  const spec = BADGE_SIZES[size] || BADGE_SIZES.md;
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-[#fbbf4d] via-brand-500 to-[#d97706] text-[#07080d] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_2px_10px_rgba(240,160,48,0.22)] ${spec.box} ${className}`}
    >
      <CampusHireMark size={spec.icon} />
    </span>
  );
}

export default BrandBadge;
