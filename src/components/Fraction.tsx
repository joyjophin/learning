import type { Fraction as FractionType } from '../lib/problems';

interface FractionProps {
  fraction: FractionType;
  className?: string;
}

export function Fraction({ fraction, className = '' }: FractionProps) {
  return (
    <div className={`flex flex-col items-center justify-center font-serif text-5xl tracking-tighter ${className}`}>
      <span className="px-2">{fraction.numerator}</span>
      <div className="h-1 w-full bg-slate-200 my-1 rounded-full"></div>
      <span className="px-2">{fraction.denominator}</span>
    </div>
  );
}
