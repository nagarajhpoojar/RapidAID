import { useEffect, useState } from "react";
import { CircleMarker, Popup } from "react-leaflet";

export interface TrafficSegment {
  id: string;
  lat: number;
  lon: number;
  congestion: number; // 0-100
  speed: number; // km/h
  roadName: string;
}

interface TrafficLayerProps {
  routeCoordinates?: [number, number][] | null;
}

export default function TrafficLayer({ routeCoordinates }: TrafficLayerProps) {
  const [trafficSegments, setTrafficSegments] = useState<TrafficSegment[]>([]);

  useEffect(() => {
    if (!routeCoordinates || routeCoordinates.length === 0) {
      setTrafficSegments([]);
      return;
    }

    // Simulate traffic congestion along the route
    const segments: TrafficSegment[] = [];
    const step = Math.max(1, Math.floor(routeCoordinates.length / 15)); // Create ~15 segments

    for (let i = 0; i < routeCoordinates.length; i += step) {
      const coord = routeCoordinates[i];
      // Simulate varying congestion levels
      const congestionBase = Math.sin((i / routeCoordinates.length) * Math.PI) * 50 + 30;
      const congestion = Math.min(100, Math.max(0, congestionBase + Math.random() * 20 - 10));
      const speed = Math.max(10, 60 - (congestion / 100) * 40);

      segments.push({
        id: `traffic-${i}`,
        lat: coord[0],
        lon: coord[1],
        congestion: Math.round(congestion),
        speed: Math.round(speed),
        roadName: `Road Segment ${segments.length + 1}`,
      });
    }

    setTrafficSegments(segments);
  }, [routeCoordinates]);

  const getCongestionColor = (congestion: number) => {
    if (congestion < 20) return "#00ff00"; // Green - clear
    if (congestion < 40) return "#ffff00"; // Yellow - light
    if (congestion < 60) return "#ff9900"; // Orange - moderate
    if (congestion < 80) return "#ff6600"; // Dark orange - heavy
    return "#ff0000"; // Red - severe
  };

  const getCongestionLabel = (congestion: number) => {
    if (congestion < 20) return "Clear";
    if (congestion < 40) return "Light";
    if (congestion < 60) return "Moderate";
    if (congestion < 80) return "Heavy";
    return "Severe";
  };

  return (
    <>
      {trafficSegments.map((segment) => (
        <CircleMarker
          key={segment.id}
          center={[segment.lat, segment.lon]}
          radius={8}
          pathOptions={{
            color: getCongestionColor(segment.congestion),
            fillColor: getCongestionColor(segment.congestion),
            fillOpacity: 0.8,
            weight: 2,
            opacity: 0.9,
          }}
        >
          <Popup>
            <div className="text-xs p-2">
              <p className="font-semibold mb-1">{segment.roadName}</p>
              <div className="space-y-1">
                <p>
                  <strong>Congestion:</strong>{" "}
                  <span className="font-bold">{segment.congestion}%</span>
                </p>
                <p>
                  <strong>Status:</strong>{" "}
                  <span className="font-bold">{getCongestionLabel(segment.congestion)}</span>
                </p>
                <p>
                  <strong>Speed:</strong>{" "}
                  <span className="font-bold">{segment.speed} km/h</span>
                </p>
              </div>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </>
  );
}
