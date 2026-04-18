import { APIProvider } from '@vis.gl/react-google-maps';
import { useGameState } from './hooks/useGameState';
import GameScreen from './components/GameScreen';
import FinalScoreScreen from './components/FinalScoreScreen';

export default function App() {
  const {
    roundLocations,
    currentRound,
    totalScore,
    currentGuess,
    setCurrentGuess,
    barangayGuess,
    setBarangayGuess,
    roundResults,
    gameState,
    submitGuess,
    nextRound,
    resetGame,
    giveUp,
  } = useGameState();

  const currentLocation = roundLocations[currentRound] ?? null;

  return (
    <APIProvider apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}>
      {gameState === 'loading' && (
        <div className="flex items-center justify-center h-screen bg-neutral-950 text-neutral-400 text-sm animate-pulse">
          Loading locations…
        </div>
      )}

      {(gameState === 'playing' || gameState === 'roundResult') && currentLocation && (
        <GameScreen
          currentRound={currentRound}
          totalScore={totalScore}
          currentLocation={currentLocation}
          currentGuess={currentGuess}
          setCurrentGuess={setCurrentGuess}
          barangayGuess={barangayGuess}
          setBarangayGuess={setBarangayGuess}
          roundResults={roundResults}
          gameState={gameState}
          onSubmitGuess={submitGuess}
          onNextRound={nextRound}
          onGiveUp={giveUp}
        />
      )}

      {gameState === 'finished' && (
        <FinalScoreScreen
          totalScore={totalScore}
          roundResults={roundResults}
          onPlayAgain={resetGame}
        />
      )}
    </APIProvider>
  );
}
