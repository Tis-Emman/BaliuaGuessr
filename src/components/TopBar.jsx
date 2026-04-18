import { TOTAL_ROUNDS } from '../constants';

export default function TopBar({ currentRound, totalScore, gameState, onGiveUp }) {
  return (
    <div className="flex items-center justify-between px-4 py-2 bg-neutral-900 border-b border-neutral-800 z-10 shrink-0">
      {/* Brand */}
      <span className="text-green-400 font-bold text-lg tracking-tight select-none">
        BaliuagGuessr
      </span>

      {/* Round indicator */}
      <div className="flex items-center gap-2">
        {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => (
          <div
            key={i}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              i < currentRound
                ? 'bg-green-400'
                : i === currentRound
                ? 'bg-green-400 ring-2 ring-green-400/40'
                : 'bg-neutral-700'
            }`}
          />
        ))}
        <span className="ml-2 text-neutral-300 text-sm font-medium">
          Round {currentRound + 1} / {TOTAL_ROUNDS}
        </span>
      </div>

      {/* Score + Give Up */}
      <div className="flex items-center gap-3">
        <div className="text-right">
          <div className="text-xs text-neutral-500 leading-none">Score</div>
          <div className="text-green-400 font-bold text-base leading-tight">
            {totalScore.toLocaleString()}
          </div>
        </div>
        {gameState === 'playing' && (
          <button
            onClick={onGiveUp}
            className="text-xs text-neutral-400 hover:text-red-400 transition-colors duration-150 border border-neutral-700 hover:border-red-400/50 rounded-lg px-3 py-1.5"
          >
            Give Up
          </button>
        )}
      </div>
    </div>
  );
}
