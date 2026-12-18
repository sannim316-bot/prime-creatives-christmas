
import Image from "next/image";

type LogoProps = {
  width?: number;
  height?: number;
  className?: string;
};

export default function Logo({
  width = 110,
  height = 42,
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
