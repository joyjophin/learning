import type { Fraction } from '../lib/problems';

interface NumberLineProps {
  fraction: Fraction;
  colorClass: string;
  fillColorClass: string;
}

export function NumberLine({ fraction, colorClass, fillColorClass }: NumberLineProps) {
  const { numerator, denominator } = fraction;
  const segments = Array.from({ length: denominator }, (_, i) => i);
  
  return (
    <div className="w-full mb-6">
      <div className="flex justify-between text-xs text-slate-400 mb-1 font-mono">
        <span>0</span>
        <span>1</span>
      </div>
      
      <div className="relative w-full h-8 flex border-2 border-slate-700 rounded-md overflow-hidden bg-slate-800">
        {segments.map((i) => {
          const isFilled = i < numerator;
          const isLast = i === denominator - 1;
          
          return (
            <div 
              key={i} 
              className={`h-full flex-1 border-slate-700 ${!isLast ? 'border-r-2' : ''} ${isFilled ? fillColorClass : 'bg-transparent'} transition-all duration-500`}
            >
            </div>
          );
        })}
      </div>
      
      <div className={`text-right text-sm mt-1 font-bold ${colorClass}`}>
        {numerator}/{denominator}
      </div>
    </div>
  );
}
