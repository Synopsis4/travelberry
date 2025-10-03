"use client";

import { useState, useCallback } from "react";
import {
  getLocationWithFallback,
  reverseGeocode,
  GeolocationResult,
  GeolocationError,
} from "@/utils/geolocation";

export interface UseGeolocationReturn {
  location: GeolocationResult | null;
  error: GeolocationError | null;
  isLoading: boolean;
  getLocation: () => Promise<void>;
  clearLocation: () => void;
}

/**
 * Custom hook for robust geolocation with automatic fallback
 *
 * Usage:
 * const { location, error, isLoading, getLocation } = useGeolocation();
 *
 * Features:
 * - GPS location (high accuracy)
 * - IP-based fallback
 * - Automatic reverse geocoding
 * - Clear error messages
 */
export function useGeolocation(): UseGeolocationReturn {
  const [location, setLocation] = useState<GeolocationResult | null>(null);
  const [error, setError] = useState<GeolocationError | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const getLocation = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { result, error: locationError } = await getLocationWithFallback();

      if (result) {
        // Try to get location name if not provided (from IP)
        let locationName = result.city
          ? `${result.city}${result.country ? ", " + result.country : ""}`
          : undefined;

        // If no name from IP, try reverse geocoding
        if (!locationName && result.latitude && result.longitude) {
          try {
            locationName = await reverseGeocode(
              result.latitude,
              result.longitude
            );
          } catch (e) {
            console.warn("Reverse geocoding failed:", e);
          }
        }

        setLocation({
          ...result,
          city: locationName || result.city,
        });
        setError(null);
      } else if (locationError) {
        setError(locationError);
        setLocation(null);
      }
    } catch (err) {
      console.error("Geolocation error:", err);
      setError({
        code: "UNKNOWN_ERROR",
        message: "An unexpected error occurred",
      });
      setLocation(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearLocation = useCallback(() => {
    setLocation(null);
    setError(null);
  }, []);

  return {
    location,
    error,
    isLoading,
    getLocation,
    clearLocation,
  };
}
