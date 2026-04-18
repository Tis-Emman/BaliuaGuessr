import { useCallback } from 'react';
import { Map, AdvancedMarker } from '@vis.gl/react-google-maps';
import { MapPin, Navigation } from 'lucide-react';
import { BALIUAG_BOUNDS, BALIUAG_CENTER, BARANGAYS, BARANGAY_BONUS } from '../constants';

export default function GuessMap({ guess, onGuessChange, barangayGuess, onBarangayChange, onSubmit }) {
  const handleMapClick = useCallback(
    (e) => {
      if (e.detail?.latLng) {
        onGuessChange({ lat: e.detail.latLng.lat, lng: e.detail.latLng.lng });
      }
    },
    [onGuessChange]
  );

  const sortedBarangays = [...BARANGAYS].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="relative w-full h-full flex flex-col">
      {/* Map fills the available space */}
      <div className="flex-1 min-h-0 rounded-xl overflow-hidden">
        <Map
          defaultCenter={BALIUAG_CENTER}
          defaultZoom={13}
          mapId="DEMO_MAP_ID"
          gestureHandling="greedy"
          restriction={{
            latLngBounds: BALIUAG_BOUNDS,
            strictBounds: true,
          }}
          onClick={handleMapClick}
          style={{ width: '100%', height: '100%' }}
        >
          {guess && (
            <AdvancedMarker position={guess}>
              <MapPin size={32} className="text-red-500 drop-shadow-lg" fill="#ef4444" strokeWidth={1.5} />
            </AdvancedMarker>
          )}
        </Map>
      </div>

      {/* Barangay selector + Submit */}
      <div className="pt-2 shrink-0 space-y-2">
        {/* Barangay Challenge */}
        <div className="flex items-center gap-2">
          <Navigation size={14} className="text-yellow-400 shrink-0" />
          <select
            value={barangayGuess}
            onChange={(e) => onBarangayChange(e.target.value)}
            className="flex-1 bg-neutral-800 text-neutral-100 text-sm rounded-lg px-3 py-2 border border-neutral-700 focus:border-yellow-400/50 focus:outline-none transition-colors appearance-none cursor-pointer"
          >
            <option value="">Guess the Barangay (+{BARANGAY_BONUS.toLocaleString()} bonus)</option>
            {sortedBarangays.map((b) => (
              <option key={b.name} value={b.name}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={onSubmit}
          disabled={!guess}
          className={`w-full py-3 rounded-xl font-semibold text-sm transition-all duration-200 ${
            guess
              ? 'bg-green-400 text-neutral-950 hover:bg-green-300 active:scale-95 shadow-lg shadow-green-400/20'
              : 'bg-neutral-800 text-neutral-600 cursor-not-allowed'
          }`}
        >
          {guess ? 'Submit Guess' : 'Click the map to place your pin'}
        </button>
      </div>
    </div>
  );
}
