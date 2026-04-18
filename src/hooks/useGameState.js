import { useState, useEffect, useCallback } from 'react';
import { haversineDistance } from '../utils/distance';
import { calculateScore } from '../utils/scoring';
import { TOTAL_ROUNDS, BARANGAY_BONUS } from '../constants';
import { getNearestBarangay, markBarangayExplored } from '../utils/barangay';

function pickRandom(arr, n) {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
}

export function useGameState() {
  const [locations, setLocations] = useState([]);
  const [roundLocations, setRoundLocations] = useState([]);
  const [currentRound, setCurrentRound] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const [currentGuess, setCurrentGuess] = useState(null);
  const [barangayGuess, setBarangayGuess] = useState('');
  const [roundResults, setRoundResults] = useState([]);
  const [gameState, setGameState] = useState('loading'); // loading | playing | roundResult | finished

  // Load locations on mount
  useEffect(() => {
    fetch('/locations.json')
      .then((r) => r.json())
      .then((data) => {
        setLocations(data);
        const picks = pickRandom(data, TOTAL_ROUNDS);
        setRoundLocations(picks);
        setGameState('playing');
      })
      .catch((err) => {
        console.error('Failed to load locations.json:', err);
        const fallback = [
          { lat: 14.9547, lng: 120.8967 },
          { lat: 14.9600, lng: 120.8990 },
          { lat: 14.9500, lng: 120.8920 },
          { lat: 14.9650, lng: 120.9050 },
          { lat: 14.9480, lng: 120.9010 },
        ];
        setLocations(fallback);
        setRoundLocations(fallback);
        setGameState('playing');
      });
  }, []);

  const submitGuess = useCallback(() => {
    if (!currentGuess) return;
    const actual = roundLocations[currentRound];
    const distance = haversineDistance(actual, currentGuess);
    const distanceScore = calculateScore(distance);

    // Barangay challenge
    const actualBarangay = getNearestBarangay(actual);
    const barangayCorrect = barangayGuess === actualBarangay;
    const barangayPoints = barangayCorrect ? BARANGAY_BONUS : 0;
    const totalRoundScore = distanceScore + barangayPoints;

    // Mark this barangay as explored
    markBarangayExplored(actualBarangay);

    const result = {
      actual,
      guess: currentGuess,
      distance,
      score: totalRoundScore,
      distanceScore,
      barangayGuess,
      actualBarangay,
      barangayCorrect,
      barangayPoints,
    };
    setRoundResults((prev) => [...prev, result]);
    setTotalScore((prev) => prev + totalRoundScore);
    setCurrentGuess(null);
    setBarangayGuess('');
    setGameState('roundResult');
  }, [currentGuess, currentRound, roundLocations, barangayGuess]);

  const nextRound = useCallback(() => {
    if (currentRound + 1 >= TOTAL_ROUNDS) {
      setGameState('finished');
    } else {
      setCurrentRound((prev) => prev + 1);
      setGameState('playing');
    }
  }, [currentRound]);

  const resetGame = useCallback(() => {
    const picks = pickRandom(locations, TOTAL_ROUNDS);
    setRoundLocations(picks);
    setCurrentRound(0);
    setTotalScore(0);
    setCurrentGuess(null);
    setBarangayGuess('');
    setRoundResults([]);
    setGameState('playing');
  }, [locations]);

  // Give up: force-submit with no barangay guess
  const giveUp = useCallback(() => {
    const actual = roundLocations[currentRound];
    const centerGuess = { lat: 14.9547, lng: 120.8967 };
    const distance = haversineDistance(actual, centerGuess);
    const distanceScore = calculateScore(distance);
    const actualBarangay = getNearestBarangay(actual);

    markBarangayExplored(actualBarangay);

    const result = {
      actual,
      guess: centerGuess,
      distance,
      score: distanceScore,
      distanceScore,
      barangayGuess: '',
      actualBarangay,
      barangayCorrect: false,
      barangayPoints: 0,
    };
    setRoundResults((prev) => [...prev, result]);
    setTotalScore((prev) => prev + distanceScore);
    setCurrentGuess(null);
    setBarangayGuess('');
    setGameState('roundResult');
  }, [currentRound, roundLocations]);

  return {
    locations,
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
  };
}
