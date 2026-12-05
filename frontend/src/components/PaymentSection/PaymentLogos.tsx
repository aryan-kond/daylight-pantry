/* Look-alike payment icons, drawn in each brand's colours.
   They are NOT the official logos. Before launch, replace them with the official artwork
   from each brand's kit, and only show the methods your payment provider supports. */

const BORDER = '#e2e8f0';

export function GooglePayLogo() {
  return (
    <svg className="pay-logo" viewBox="0 0 44 44" aria-hidden="true" focusable="false">
      <rect x="0.5" y="0.5" width="43" height="43" rx="12" fill="#ffffff" stroke={BORDER} />
      <g fill="none" strokeWidth="4.2">
        <path d="M28.36 15.64A9 9 0 0 0 15.64 15.64" stroke="#ea4335" />
        <path d="M15.64 15.64A9 9 0 0 0 15.64 28.36" stroke="#fbbc05" />
        <path d="M15.64 28.36A9 9 0 0 0 28.36 28.36" stroke="#34a853" />
        <path d="M28.36 28.36A9 9 0 0 0 31 22" stroke="#4285f4" />
        <path d="M23 22H33" stroke="#4285f4" />
      </g>
    </svg>
  );
}

export function PhonePeLogo() {
  return (
    <svg className="pay-logo" viewBox="0 0 44 44" aria-hidden="true" focusable="false">
      <rect width="44" height="44" rx="12" fill="#5f259f" />
      <text
        x="22"
        y="28"
        textAnchor="middle"
        fontSize="17"
        fontWeight="700"
        fill="#ffffff"
        fontFamily="Arial, sans-serif"
      >
        Pe
      </text>
    </svg>
  );
}

export function PaytmLogo() {
  return (
    <svg className="pay-logo" viewBox="0 0 44 44" aria-hidden="true" focusable="false">
      <rect x="0.5" y="0.5" width="43" height="43" rx="12" fill="#ffffff" stroke={BORDER} />
      <text
        x="22"
        y="26"
        textAnchor="middle"
        fontSize="11.5"
        fontWeight="700"
        fontFamily="Arial, sans-serif"
      >
        <tspan fill="#002e6e">pay</tspan>
        <tspan fill="#00b9f1">tm</tspan>
      </text>
    </svg>
  );
}

export function BhimLogo() {
  return (
    <svg className="pay-logo" viewBox="0 0 44 44" aria-hidden="true" focusable="false">
      <rect x="0.5" y="0.5" width="43" height="43" rx="12" fill="#ffffff" stroke={BORDER} />
      <text
        x="22"
        y="24"
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill="#18243a"
        fontFamily="Arial, sans-serif"
      >
        BHIM
      </text>
      <rect x="11" y="29" width="11" height="3" fill="#f26f21" />
      <rect x="22" y="29" width="11" height="3" fill="#128807" />
    </svg>
  );
}

export function AmazonPayLogo() {
  return (
    <svg className="pay-logo" viewBox="0 0 44 44" aria-hidden="true" focusable="false">
      <rect x="0.5" y="0.5" width="43" height="43" rx="12" fill="#ffffff" stroke={BORDER} />
      <text
        x="22"
        y="20"
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="700"
        fill="#18243a"
        fontFamily="Arial, sans-serif"
      >
        amazon
      </text>
      <path
        d="M12 24.5c6 4 14 4 20 0"
        fill="none"
        stroke="#ff9900"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <text
        x="22"
        y="37"
        textAnchor="middle"
        fontSize="9"
        fontWeight="600"
        fill="#18243a"
        fontFamily="Arial, sans-serif"
      >
        pay
      </text>
    </svg>
  );
}
