/**
 * Robust Geolocation Utility
 * Implements multiple fallback mechanisms for reliable location detection
 */

export interface GeolocationResult {
  latitude: number;
  longitude: number;
  accuracy?: number;
  method: "gps" | "ip" | "manual";
  city?: string;
  country?: string;
}

export interface GeolocationError {
  code: string;
  message: string;
}

/**
 * Get location using native GPS/WiFi geolocation
 */
export async function getGPSLocation(
  timeout: number = 10000
): Promise<GeolocationResult> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject({
        code: "NOT_SUPPORTED",
        message: "Geolocation is not supported by your browser",
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          method: "gps",
        });
      },
      (error) => {
        let code = "UNKNOWN_ERROR";
        let message = "Failed to get location";

        switch (error.code) {
          case error.PERMISSION_DENIED:
            code = "PERMISSION_DENIED";
            message = "Location permission denied";
            break;
          case error.POSITION_UNAVAILABLE:
            code = "POSITION_UNAVAILABLE";
            message = "Location information unavailable";
            break;
          case error.TIMEOUT:
            code = "TIMEOUT";
            message = "Location request timed out";
            break;
        }

        reject({ code, message });
      },
      {
        enableHighAccuracy: true,
        timeout,
        maximumAge: 0,
      }
    );
  });
}

/**
 * Get approximate location using IP address
 * Uses ipapi.co - free, no API key required
 */
export async function getIPLocation(): Promise<GeolocationResult> {
  try {
    const response = await fetch("https://ipapi.co/json/", {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("IP geolocation service unavailable");
    }

    const data = await response.json();

    if (data.error) {
      throw new Error(data.reason || "IP geolocation failed");
    }

    return {
      latitude: parseFloat(data.latitude),
      longitude: parseFloat(data.longitude),
      method: "ip",
      city: data.city,
      country: data.country_name,
    };
  } catch (error) {
    throw {
      code: "IP_LOCATION_FAILED",
      message: "Failed to get location from IP address",
    };
  }
}

/**
 * Get location with automatic fallback
 * 1. Try GPS first
 * 2. Fallback to IP geolocation
 * 3. Return error if both fail
 */
export async function getLocationWithFallback(): Promise<{
  result?: GeolocationResult;
  error?: GeolocationError;
}> {
  try {
    // Try GPS first
    const result = await getGPSLocation();
    return { result };
  } catch (gpsError) {
    console.warn("GPS location failed, trying IP geolocation:", gpsError);

    try {
      // Fallback to IP geolocation
      const result = await getIPLocation();
      return { result };
    } catch (ipError) {
      console.error("All location methods failed:", ipError);
      return {
        error: {
          code: "ALL_METHODS_FAILED",
          message: "Unable to determine location. Please enter manually.",
        },
      };
    }
  }
}

/**
 * Get location name from coordinates using reverse geocoding
 * Uses OpenStreetMap Nominatim (free, no API key)
 */
export async function reverseGeocode(
  latitude: number,
  longitude: number
): Promise<string> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10`,
      {
        headers: {
          "User-Agent": "TravelBerry App",
        },
      }
    );

    if (!response.ok) {
      throw new Error("Reverse geocoding failed");
    }

    const data = await response.json();

    // Build location name from available data
    const parts = [];
    if (data.address.city) parts.push(data.address.city);
    else if (data.address.town) parts.push(data.address.town);
    else if (data.address.village) parts.push(data.address.village);

    if (data.address.country) parts.push(data.address.country);

    return parts.length > 0
      ? parts.join(", ")
      : `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
  } catch (error) {
    console.error("Reverse geocoding error:", error);
    return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
  }
}
