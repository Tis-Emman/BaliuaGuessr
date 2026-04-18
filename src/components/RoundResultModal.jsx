import { useEffect, useState, useCallback } from 'react';
import { Map, AdvancedMarker, Polyline, useMap } from '@vis.gl/react-google-maps';
import { MapPin, Check, X, ExternalLink } from 'lucide-react';
import { formatDistance } from '../utils/scoring';
import { TOTAL_ROUNDS, BARANGAY_BONUS } from '../constants';

/**
 * Animated score counter hook.
 */
function useCountUp(target, duration = 900) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    setValue(0);
    let start = null;
    let raf;
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      setValue(Math.floor(progress * target));
      if (progress < 1) {
        raf = requestAnimationFrame(step);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return value;
}

/**
 * Fits the map to show both the actual and guess pins with padding.
 */
function FitBounds({ actual, guess }) {
  const map = useMap('result-map');

  useEffect(() => {
    if (!map || !window.google) return;
    const bounds = new window.google.maps.LatLngBounds();
    bounds.extend(actual);
    bounds.extend(guess);
    map.fitBounds(bounds, { top: 40, bottom: 40, left: 40, right: 40 });
  }, [map, actual, guess]);

  return null;
}

export default function RoundResultModal({ result, currentRound, onNext }) {
  const { actual, guess, distance, score, distanceScore, actualBarangay, barangayGuess, barangayCorrect, barangayPoints } = result;
  const displayScore = useCountUp(score);

  const isLastRound = currentRound + 1 >= TOTAL_ROUNDS;

  // Center the mini-map between actual and guess
  const mapCenter = {
    lat: (actual.lat + guess.lat) / 2,
    lng: (actual.lng + guess.lng) / 2,
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/70 p-4">
      <div className="bg-neutral-900 rounded-2xl overflow-hidden shadow-2xl w-full max-w-4xl flex flex-col max-h-[95vh]">
        {/* Header */}
        <div className="px-6 pt-5 pb-3 shrink-0">
          <div className="text-xs text-neutral-500 uppercase tracking-widest mb-1">
            Round {currentRound + 1} Result
          </div>
          <div className="flex items-end gap-3">
            <span className="text-5xl font-bold text-green-400 tabular-nums leading-none">
              {displayScore.toLocaleString()}
            </span>
            <span className="text-neutral-500 text-lg mb-1">/ {(5000 + BARANGAY_BONUS).toLocaleString()} pts</span>
          </div>
          <div className="mt-2 text-neutral-400 text-sm">
            You were{' '}
            <span className="text-white font-medium">{formatDistance(distance)}</span>{' '}
            from the actual location.{' '}
            <span className="text-neutral-500">({distanceScore.toLocaleString()} pts)</span>
          </div>

          {/* Barangay challenge result */}
          <div className={`mt-2 flex items-center gap-2 text-sm rounded-lg px-3 py-2 ${
            barangayCorrect ? 'bg-green-400/10 text-green-400' : 'bg-red-400/10 text-red-400'
          }`}>
            {barangayCorrect ? <Check size={16} /> : <X size={16} />}
            <div>
              <span className="font-medium">Barangay: {actualBarangay}</span>
              {barangayGuess && !barangayCorrect && (
                <span className="text-neutral-500 ml-1">(you guessed: {barangayGuess})</span>
              )}
              {!barangayGuess && (
                <span className="text-neutral-500 ml-1">(no guess)</span>
              )}
              {barangayCorrect && (
                <span className="ml-2 text-yellow-400 font-bold">+{BARANGAY_BONUS.toLocaleString()}</span>
              )}
            </div>
          </div>
        </div>

        {/* Result map */}
        <div
          className="mx-4 rounded-xl overflow-hidden"
          style={{ height: '50vh' }}
        >
          <Map
            id="result-map"
            defaultCenter={mapCenter}
            defaultZoom={14}
            mapId="DEMO_MAP_ID"
            gestureHandling="greedy"
            zoomControl
            streetViewControl={false}
            mapTypeControl={false}
            fullscreenControl={false}
            style={{ width: '100%', height: '100%' }}
          >
            {/* Auto-zoom to fit both pins */}
            <FitBounds actual={actual} guess={guess} />

            {/* Polyline connecting actual ↔ guess */}
            <Polyline
              path={[actual, guess]}
              strokeColor="#facc15"
              strokeOpacity={1}
              strokeWeight={3}
            />

            {/* Actual location — green pin, links to Google Maps Street View */}
            <AdvancedMarker position={actual}>
              <a
                href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${actual.lat},${actual.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                title="Open in Google Street View"
                className="flex flex-col items-center cursor-pointer hover:scale-110 transition-transform"
              >
                <MapPin size={32} className="text-green-400 drop-shadow-lg" fill="#4ade80" strokeWidth={1.5} />
                <div className="text-[10px] text-white bg-neutral-900/80 rounded px-1 mt-0.5 whitespace-nowrap flex items-center gap-0.5">
                  Actual <ExternalLink size={8} />
                </div>
              </a>
            </AdvancedMarker>

            {/* Guess — red pin, links to Google Maps Street View */}
            <AdvancedMarker position={guess}>
              <a
                href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${guess.lat},${guess.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                title="Open in Google Street View"
                className="flex flex-col items-center cursor-pointer hover:scale-110 transition-transform"
              >
                <MapPin size={32} className="text-red-500 drop-shadow-lg" fill="#ef4444" strokeWidth={1.5} />
                <div className="text-[10px] text-white bg-neutral-900/80 rounded px-1 mt-0.5 whitespace-nowrap flex items-center gap-0.5">
                  Your Guess <ExternalLink size={8} />
                </div>
              </a>
            </AdvancedMarker>
          </Map>
        </div>

        {/* CTA */}
        <div className="px-4 py-4 shrink-0">
          <button
            onClick={onNext}
            className="w-full py-3 bg-green-400 hover:bg-green-300 active:scale-95 text-neutral-950 font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-green-400/20"
          >
            {isLastRound ? 'See Final Score' : 'Next Round'}
          </button>
        </div>
      </div>
    </div>
  );
}
