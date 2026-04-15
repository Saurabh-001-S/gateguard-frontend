import { useState, useCallback } from "react";

interface GeoState {
  latitude:  number | null;
  longitude: number | null;
  error:     string | null;
  loading:   boolean;
}

export function useLocation() {
  const [state, setState] = useState<GeoState>({
    latitude: null, longitude: null, error: null, loading: false,
  });

  const getLocation = useCallback((): Promise<{ latitude: number; longitude: number }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        const err = "Geolocation not supported by this browser";
        setState(s => ({ ...s, error: err }));
        reject(new Error(err));
        return;
      }

      setState(s => ({ ...s, loading: true, error: null }));

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setState({ latitude, longitude, error: null, loading: false });
          resolve({ latitude, longitude });
        },
        (err) => {
          const msg = err.code === 1
            ? "Location permission denied. Please allow access."
            : "Unable to retrieve location. Try again.";
          setState(s => ({ ...s, error: msg, loading: false }));
          reject(new Error(msg));
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    });
  }, []);

  return { ...state, getLocation };
}
