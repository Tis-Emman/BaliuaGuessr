import TopBar from './TopBar';
import StreetViewPanel from './StreetViewPanel';
import GuessMap from './GuessMap';
import RoundResultModal from './RoundResultModal';

export default function GameScreen({
  currentRound,
  totalScore,
  currentLocation,
  currentGuess,
  setCurrentGuess,
  barangayGuess,
  setBarangayGuess,
  roundResults,
  gameState,
  onSubmitGuess,
  onNextRound,
  onGiveUp,
}) {
  const lastResult = roundResults[roundResults.length - 1] ?? null;

  return (
    <div className="flex flex-col h-screen bg-neutral-950 overflow-hidden">
      {/* Top bar */}
      <TopBar
        currentRound={currentRound}
        totalScore={totalScore}
        gameState={gameState}
        onGiveUp={onGiveUp}
      />

      {/*
        Main play area:
        - Desktop (md+): horizontal split, SV left 65%, map right 35%
        - Mobile: stacked, SV top 60vh, map bottom 40vh
      */}
      <div className="flex flex-col md:flex-row flex-1 min-h-0 gap-2 p-2">
        {/* Street View panel */}
        <div className="h-[60vh] md:h-auto md:flex-[65] rounded-xl overflow-hidden">
          {currentLocation && <StreetViewPanel location={currentLocation} />}
        </div>

        {/* Guess map panel */}
        <div className="flex-1 md:flex-[35] flex flex-col min-h-0 pb-2 md:pb-0">
          <GuessMap
            guess={currentGuess}
            onGuessChange={setCurrentGuess}
            barangayGuess={barangayGuess}
            onBarangayChange={setBarangayGuess}
            onSubmit={onSubmitGuess}
          />
        </div>
      </div>

      {/* Round result overlay */}
      {gameState === 'roundResult' && lastResult && (
        <RoundResultModal
          result={lastResult}
          currentRound={currentRound}
          onNext={onNextRound}
        />
      )}
    </div>
  );
}
