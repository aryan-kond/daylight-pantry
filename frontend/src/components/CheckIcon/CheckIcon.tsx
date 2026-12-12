import './CheckIcon.css';

// Adapted from the "check" icon by Avijit Dey (AnimateIcons, https://animateicons.in), MIT licence.
// The tick draws itself and pops slightly when it appears, and again when the mouse enters it.
// The original needs the "motion" package; this version uses plain CSS, so nothing extra is needed.

type CheckIconProps = {
  size?: number;
  className?: string;
};

export default function CheckIcon({ size = 24, className = '' }: CheckIconProps) {
  return (
    <span className={`check-icon ${className}`} aria-hidden="true">
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 14.5C5 14.5 6.5 14.5 8.5 18C8.5 18 14.0588 8.83333 19 7" />
      </svg>
    </span>
  );
}
