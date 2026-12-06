import googlePayMark from '../../assets/payment/google-pay-mark.svg';

/* Payment icons. Google Pay is Google's own mark, unchanged. The others are look-alike
   circles drawn in each brand's colours: NOT the official logos. Before launch, replace them
   with the official artwork, and only show the methods your payment provider supports. */

const BORDER = '#e2e8f0';

/** Google's official mark. Its own pill shape stays as it is, because Google does not allow changes. */
export function GooglePayLogo() {
  return <img src={googlePayMark} width={56} height={30} alt="" className="pm-logo-gpay" />;
}

export function PhonePeLogo() {
  return (
    <svg className="pm-logo" viewBox="0 0 44 44" aria-hidden="true" focusable="false">
      <circle cx="22" cy="22" r="22" fill="#5f259f" />
      <text
        x="22"
        y="29.5"
        textAnchor="middle"
        fontSize="19"
        fontWeight="700"
        fill="#ffffff"
        fontFamily="'Nirmala UI', 'Noto Sans Devanagari', Mangal, sans-serif"
      >
        पे
      </text>
    </svg>
  );
}

export function PaytmLogo() {
  return (
    <svg className="pm-logo" viewBox="0 0 44 44" aria-hidden="true" focusable="false">
      <circle cx="22" cy="22" r="21.25" fill="#ffffff" stroke={BORDER} strokeWidth="1.5" />
      <text
        x="22"
        y="25.5"
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="Arial, sans-serif"
      >
        <tspan fill="#002e6e">pay</tspan>
        <tspan fill="#00b9f1">tm</tspan>
      </text>
    </svg>
  );
}

export function AmazonPayLogo() {
  return (
    <svg className="pm-logo" viewBox="0 0 44 44" aria-hidden="true" focusable="false">
      <circle cx="22" cy="22" r="21.25" fill="#ffffff" stroke={BORDER} strokeWidth="1.5" />
      <text
        x="22"
        y="26"
        textAnchor="middle"
        fontSize="22"
        fontWeight="700"
        fill="#18243a"
        fontFamily="Arial, sans-serif"
      >
        a
      </text>
      <path
        d="M13.5 29.5c5.5 3.6 11.5 3.6 17 0"
        fill="none"
        stroke="#ff9900"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
