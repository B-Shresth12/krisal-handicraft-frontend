import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const LOGO_SRC = '/assets/aistudio/Krisal-Handicraft-11_17ced515.jpg';

const logoFrameVariants = cva(
  'inline-flex items-center justify-center overflow-hidden relative shrink-0',
  {
    variants: {
      size: {
        sm: 'w-[96px] h-[54px]',
        md: 'w-[112px] h-[62px]',
        lg: 'w-[136px] h-[76px]',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

export interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function BrandLogo({ size = 'md', className = '' }: BrandLogoProps) {
  return (
    <span className={cn(logoFrameVariants({ size }), className)}>
      <img
        src={LOGO_SRC}
        alt="Krisal Handicraft"
        className="w-full h-full object-cover object-center scale-[1.24] mix-blend-multiply block"
        referrerPolicy="no-referrer"
      />
    </span>
  );
}
