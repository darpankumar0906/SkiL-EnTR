import { useEffect, useState, useRef } from 'react';
import { getTimerSeconds } from '../data/difficultyLevels';

export default function QuestionTimer({ difficulty, onTimeout, isActive = true }) {
  const [remaining, setRemaining] = useState(() => getTimerSeconds(difficulty));
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!isActive) return;
    const total = getTimerSeconds(difficulty);
    setRemaining(total);

    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          onTimeout?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [difficulty, isActive, onTimeout]);

  const total = getTimerSeconds(difficulty);
  const pct = total > 0 ? (remaining / total) * 100 : 0;
  const isLow = remaining <= 10;

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full bg-slate-700 overflow-hidden">
        <div
          className={`h-full transition-all duration-1000 linear ${isLow ? 'bg-rose-500' : 'bg-amber-500'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`text-sm font-mono tabular-nums min-w-[2ch] ${isLow ? 'text-rose-400' : 'text-slate-400'}`}>
        {remaining}s
      </span>
    </div>
  );
}
