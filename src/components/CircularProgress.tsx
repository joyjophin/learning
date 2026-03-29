interface CircularProgressProps {
  value: number; // 0 to 100
  label: string;
}

export function CircularProgress({ value, label }: CircularProgressProps) {
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div className="flex flex-col items-center p-4 bg-slate-800 rounded-xl border border-slate-700 shadow-md">
      <div className="relative w-24 h-24 mb-3">
        {/* Background Circle */}
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="48"
            cy="48"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-slate-700"
          />
          {/* Progress Circle */}
          <circle
            cx="48"
            cy="48"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="text-teal-400 transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xl font-bold text-slate-100">{value}%</span>
        </div>
      </div>
      <span className="text-sm text-slate-300 font-medium text-center">{label}</span>
    </div>
  );
}
