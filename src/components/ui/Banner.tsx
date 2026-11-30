import { cn } from "@/src/utils";

import { Background } from "./Background";

type Props = {
  photoSrc?: string;
  /** The photo's dominant colour, shown while it loads. */
  photoColor?: string;
  title: string;
  subtitle?: string;
  className?: string;
};

const Banner = ({
  photoSrc,
  photoColor,
  title,
  subtitle,
  className,
}: Props) => (
  <Background
    src={photoSrc}
    alt=""
    className={cn("flex h-40 flex-col bg-gray-300", className)}
    style={{ backgroundColor: photoColor }}
  >
    <div className="absolute inset-0 bg-linear-to-t from-scrim/65 via-scrim/15 to-transparent" />

    <div className="absolute bottom-4 left-6 text-white text-shadow-md text-shadow-scrim/30">
      <p className="text-2xl leading-tight font-bold">{title}</p>
      {subtitle && <p className="mt-0.5 text-sm text-white/85">{subtitle}</p>}
    </div>
  </Background>
);

export default Banner;
