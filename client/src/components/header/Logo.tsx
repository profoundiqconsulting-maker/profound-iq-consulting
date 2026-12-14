import { BrandLogo } from "@/components/BrandLogo";

type LogoProps = {
  compactOnMobile?: boolean;
  className?: string;
  context?: string;
};

export function Logo({ compactOnMobile, className, context = "public page" }: LogoProps) {
  return (
    <BrandLogo
      context={context}
      compactOnMobile={compactOnMobile}
      className={className}
    />
  );
}

