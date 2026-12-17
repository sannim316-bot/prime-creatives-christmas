
import Image from "next/image";

type LogoProps = {
  width?: number;
  height?: number;
  className?: string;
};

export default function Logo({
  width = 160,
  height = 60,
  className = "",
}: LogoProps) {
  return (
    <Image
      src="/prime-creatives-logo.webp"
      alt="Prime Creatives"
      width={width}
      height={height}
      priority
      className={`object-contain ${className}`}
    />
  );
}
