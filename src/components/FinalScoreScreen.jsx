import { useEffect, useState } from 'react';
import { Check, X, Compass } from 'lucide-react';
import { TOTAL_ROUNDS, BARANGAY_BONUS } from '../constants';
import { formatDistance } from '../utils/scoring';
import { getExplorationProgress } from '../utils/barangay';

function useCountUp(target, duration = 1200) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration]);
  return value;
}

function ScoreBar({ score, maxScore = 5000 }) {
  const pct = Math.round((score / maxScore) * 100);
  return (
    <div className="w-full bg-neutral-800 rounded-full h-1.5 overflow-hidden">
      <div
        className="h-full bg-green-400 rounded-full transition-all duration-700"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

const MAX_PER_ROUND = 5000 + BARANGAY_BONUS;

function grade(total) {
  const pct = total / (TOTAL_ROUNDS * MAX_PER_ROUND);
  if (pct >= 0.9) return { label: 'Perfect', color: 'text-yellow-300' };
  if (pct >= 0.7) return { label: 'Excellent', color: 'text-green-400' };
  if (pct >= 0.5) return { label: 'Good', color: 'text-teal-400' };
  if (pct >= 0.3) return { label: 'Fair', color: 'text-orange-400' };
  return { label: 'Keep Practicing', color: 'text-red-400' };
}

export default function FinalScoreScreen({ totalScore, roundResults, onPlayAgain }) {
  const displayScore = useCountUp(totalScore);
  const maxScore = TOTAL_ROUNDS * MAX_PER_ROUND;
  const { label, color } = grade(totalScore);
  const exploration = getExplorationProgress();

  const barangaysCorrect = roundResults.filter((r) => r.barangayCorrect).length;

  return (
    <div className="flex flex-col items-center justify-start min-h-screen bg-neutral-950 text-neutral-100 px-4 py-10 overflow-y-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="text-xs uppercase tracking-widest text-neutral-500 mb-2">
          Game Over — BaliuagGuessr
        </div>
        <div className={`text-3xl font-bold mb-1 ${color}`}>{label}</div>
        <div className="text-7xl font-black tabular-nums text-white leading-none">
          {displayScore.toLocaleString()}
        </div>
        <div className="text-neutral-500 mt-1">
          out of {maxScore.toLocaleString()} points
        </div>

        <div className="mt-4 w-full max-w-xs mx-auto">
          <ScoreBar score={totalScore} maxScore={maxScore} />
        </div>
      </div>

      {/* Explorer Progress */}
      <div className="w-full max-w-md mb-6">
        <div className="bg-neutral-900 rounded-xl px-4 py-4">
          <div className="flex items-center gap-2 mb-3">
            <Compass size={16} className="text-yellow-400" />
            <span className="text-xs uppercase tracking-widest text-neutral-500">
              Baliuag Explorer
            </span>
          </div>
          <div className="flex items-end justify-between mb-2">
            <span className="text-lg font-bold text-white">
              {exploration.explored.length} / {exploration.total} barangays
            </span>
            <span className="text-sm text-yellow-400 font-medium">{exploration.percent}%</span>
          </div>
          <div className="w-full bg-neutral-800 rounded-full h-2 overflow-hidden">
            <div
              className="h-full bg-yellow-400 rounded-full transition-all duration-700"
              style={{ width: `${exploration.percent}%` }}
            />
          </div>
          {exploration.percent === 100 && (
            <div className="mt-2 text-sm text-yellow-300 font-medium">
              You've explored all of Baliuag!
            </div>
          )}
        </div>
      </div>

      {/* Barangay accuracy stat */}
      <div className="w-full max-w-md mb-6">
        <div className="bg-neutral-900 rounded-xl px-4 py-3 flex items-center justify-between">
          <span className="text-sm text-neutral-400">Barangay Accuracy</span>
          <span className="font-bold text-yellow-400">
            {barangaysCorrect} / {TOTAL_ROUNDS} correct
          </span>
        </div>
      </div>

      {/* Per-round breakdown */}
      <div className="w-full max-w-md space-y-3 mb-10">
        <h2 className="text-xs uppercase tracking-widest text-neutral-500 mb-3">
          Round Breakdown
        </h2>
        {roundResults.map((r, i) => (
          <div
            key={i}
            className="bg-neutral-900 rounded-xl px-4 py-3 flex flex-col gap-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-400">Round {i + 1}</span>
              <span className="font-bold text-green-400 text-sm">
                {r.score.toLocaleString()} pts
              </span>
            </div>
            <ScoreBar score={r.score} maxScore={MAX_PER_ROUND} />
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-500">
                Distance: <span className="text-neutral-300">{formatDistance(r.distance)}</span>
                <span className="text-neutral-600 ml-1">({r.distanceScore} pts)</span>
              </span>
              <span className={`flex items-center gap-1 ${r.barangayCorrect ? 'text-green-400' : 'text-neutral-600'}`}>
                {r.barangayCorrect ? <Check size={12} /> : <X size={12} />}
                {r.actualBarangay}
                {r.barangayCorrect && <span className="text-yellow-400 ml-1">+{BARANGAY_BONUS.toLocaleString()}</span>}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Play again */}
      <button
        onClick={onPlayAgain}
        className="px-10 py-3.5 bg-green-400 hover:bg-green-300 active:scale-95 text-neutral-950 font-bold rounded-2xl transition-all duration-200 shadow-xl shadow-green-400/20 text-base"
      >
        Play Again
      </button>
    </div>
  );
}
