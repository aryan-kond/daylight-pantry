import googlePay from '../../assets/payment/icons8-google-pay-50.png';
import phonePe from '../../assets/payment/icons8-phone-pe-48.png';
import paytm from '../../assets/payment/icons8-paytm-48.png';
import amazonPay from '../../assets/payment/icons8-amazon-pay-32.png';

/* Payment icons from Icons8. Each sits in a white circle, the same size as the other icons.
   The image sizes differ because the pictures have different amounts of empty space around them. */

type PngLogoProps = { src: string; size: number };

function PngLogo({ src, size }: PngLogoProps) {
  return (
    <span className="pm-logo pm-logo--png">
      <img src={src} alt="" width={size} height={size} />
    </span>
  );
}

export function GooglePayLogo() {
  return <PngLogo src={googlePay} size={30} />;
}

export function PhonePeLogo() {
  return <PngLogo src={phonePe} size={40} />;
}

export function PaytmLogo() {
  return <PngLogo src={paytm} size={34} />;
}

export function AmazonPayLogo() {
  return <PngLogo src={amazonPay} size={34} />;
}
