import type { SVGProps } from 'react';

// A funnel icon. It draws itself once when the page loads and then stays drawn.
// People who prefer less motion get the finished icon straight away.
export default function FilterIcon({
  size = 24,
  ...props
}: SVGProps<SVGSVGElement> & { size?: number }) {
  const reduceMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <svg
      width={size}
      height={size}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      {...props}
    >
      <path
        fill="none"
        stroke="currentColor"
        strokeDasharray="54"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M5 4h14l-5 6.5v9.5l-4 -4v-5.5Z"
      >
        {!reduceMotion && (
          <animate fill="freeze" attributeName="stroke-dashoffset" dur="0.6s" values="54;0" />
        )}
      </path>
    </svg>
  );
}
