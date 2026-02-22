import { useState, useCallback } from "react";

export interface RouteData {
  coordinates: [number, number][]; // [lat, lon] pairs
  distance: number; // in meters
  duration: number; // in seconds
  instructions: RouteInstruction[];
}

export interface RouteInstruction {
  text: string;
  distance: number;
  duration: number;
}

interface UseRoutingReturn {
  calculateRoute: (
    sourceLat: number,
    sourceLon: number,
    destLat: number,
    destLon: number
  ) => Promise<RouteData | null>;
  isLoading: boolean;
  error: string | null;
}

export function useRouting(): UseRoutingReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const calculateRoute = useCallback(
    async (
      sourceLat: number,
      sourceLon: number,
      destLat: number,
      destLon: number
    ): Promise<RouteData | null> => {
      setIsLoading(true);
      setError(null);

      try {
        // OSRM uses lon,lat format
        const url = `https://router.project-osrm.org/route/v1/driving/${sourceLon},${sourceLat};${destLon},${destLat}?overview=full&geometries=geojson&steps=true`;

        const response = await fetch(url);

        if (!response.ok) {
          throw new Error("Routing request failed");
        }

        const data = await response.json();

        if (data.code !== "Ok" || !data.routes || data.routes.length === 0) {
          throw new Error("No route found");
        }

        const route = data.routes[0];
        
        // Convert GeoJSON coordinates [lon, lat] to [lat, lon] for Leaflet
        const coordinates: [number, number][] = route.geometry.coordinates.map(
          (coord: [number, number]) => [coord[1], coord[0]]
        );

        // Extract turn-by-turn instructions
        const instructions: RouteInstruction[] = [];
        if (route.legs && route.legs[0] && route.legs[0].steps) {
          for (const step of route.legs[0].steps) {
            if (step.maneuver && step.maneuver.instruction) {
              instructions.push({
                text: step.maneuver.instruction,
                distance: step.distance,
                duration: step.duration,
              });
            }
          }
        }

        return {
          coordinates,
          distance: route.distance,
          duration: route.duration,
          instructions,
        };
      } catch (err) {
        setError(err instanceof Error ? err.message : "Route calculation failed");
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  return { calculateRoute, isLoading, error };
}

// Helper function to format distance
export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
}

// Helper function to format duration
export function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${Math.round(seconds)} sec`;
  }
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m`;
}
