import { useEffect, useRef } from 'react';
import { useApiIsLoaded } from '@vis.gl/react-google-maps';

/**
 * Renders a Google Street View panorama imperatively.
 * @vis.gl/react-google-maps does not yet ship a first-class StreetViewPanorama
 * component, so we create one via the Maps JS API directly inside a useEffect
 * once the APIProvider has loaded the SDK (detected via useApiIsLoaded()).
 */
export default function StreetViewPanel({ location }) {
  const containerRef = useRef(null);
  const panoramaRef = useRef(null);
  const apiLoaded = useApiIsLoaded();

  // Create the panorama once the API is ready
  useEffect(() => {
    if (!apiLoaded || !containerRef.current) return;

    panoramaRef.current = new window.google.maps.StreetViewPanorama(
      containerRef.current,
      {
        position: { lat: location.lat, lng: location.lng },
        pov: { heading: Math.random() * 360, pitch: 0 },
        zoom: 1,
        addressControl: false,       // CRITICAL: hide address / location name
        showRoadLabels: false,        // CRITICAL: hide street name labels
        fullscreenControl: false,
        linksControl: true,           // allow walking around
        panControl: true,
        zoomControl: true,
        motionTracking: false,
        motionTrackingControl: false,
      }
    );
  }, [apiLoaded]); // eslint-disable-line react-hooks/exhaustive-deps
  // Only run once on API load; location changes handled below

  // Update position when the round changes (new location prop)
  useEffect(() => {
    if (!panoramaRef.current) return;
    panoramaRef.current.setPosition({ lat: location.lat, lng: location.lng });
    panoramaRef.current.setPov({ heading: Math.random() * 360, pitch: 0 });
  }, [location]);

  if (!apiLoaded) {
    return (
      <div className="flex items-center justify-center w-full h-full bg-neutral-900">
        <div className="text-neutral-500 text-sm animate-pulse">Loading Street View…</div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full"
      aria-label="Street View panorama"
    />
  );
}
