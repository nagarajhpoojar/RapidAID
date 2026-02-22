import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, useMap, Marker, Polyline, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { ZoomIn, ZoomOut, Maximize2 } from "lucide-react";
import TrafficLayer from "./TrafficLayer";
import EmergencyAlertsLayer from "./EmergencyAlertsLayer";

// Custom marker icons
const createCustomIcon = (color: string, emoji: string) => {
  return L.divIcon({
    className: "custom-marker",
    html: `
      <div style="
        width: 40px;
        height: 40px;
        background: ${color};
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        border: 3px solid white;
      ">
        <span style="transform: rotate(45deg); font-size: 16px;">${emoji}</span>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40],
  });
};

const sourceIcon = createCustomIcon("#10b981", "🚑");
const destinationIcon = createCustomIcon("#ef4444", "🏥");

interface MapViewProps {
  center?: [number, number];
  zoom?: number;
  className?: string;
  sourceLocation?: { lat: number; lon: number; name: string } | null;
  destinationLocation?: { lat: number; lon: number; name: string } | null;
  routeCoordinates?: [number, number][] | null;
  onMapCenterChange?: (lat: number, lon: number) => void;
}

function MapController({ 
  center, 
  zoom,
  sourceLocation,
  destinationLocation,
  routeCoordinates,
  onMapCenterChange
}: { 
  center: [number, number]; 
  zoom: number;
  sourceLocation?: { lat: number; lon: number } | null;
  destinationLocation?: { lat: number; lon: number } | null;
  routeCoordinates?: [number, number][] | null;
  onMapCenterChange?: (lat: number, lon: number) => void;
}) {
  const map = useMap();
  
  useEffect(() => {
    // If we have a route, fit bounds to show the entire route
    if (routeCoordinates && routeCoordinates.length > 0) {
      const bounds = L.latLngBounds(routeCoordinates);
      map.fitBounds(bounds, { padding: [50, 50] });
    } else if (sourceLocation && destinationLocation) {
      // If we have both locations but no route yet, fit to both points
      const bounds = L.latLngBounds([
        [sourceLocation.lat, sourceLocation.lon],
        [destinationLocation.lat, destinationLocation.lon]
      ]);
      map.fitBounds(bounds, { padding: [50, 50] });
    } else if (sourceLocation) {
      // Just source
      map.setView([sourceLocation.lat, sourceLocation.lon], 14);
    } else if (destinationLocation) {
      // Just destination
      map.setView([destinationLocation.lat, destinationLocation.lon], 14);
    } else {
      // Default view
      map.setView(center, zoom);
    }
  }, [map, center, zoom, sourceLocation, destinationLocation, routeCoordinates]);
  
  useEffect(() => {
    const handleMoveEnd = () => {
      const center = map.getCenter();
      onMapCenterChange?.(center.lat, center.lng);
    };
    
    map.on("moveend", handleMoveEnd);
    
    // Initial center
    const initialCenter = map.getCenter();
    onMapCenterChange?.(initialCenter.lat, initialCenter.lng);
    
    return () => {
      map.off("moveend", handleMoveEnd);
    };
  }, [map, onMapCenterChange]);

  return (
    <MapControls map={map} />
  );
}

function MapControls({ map }: { map: L.Map }) {
  const handleZoomIn = () => {
    map.zoomIn();
  };

  const handleZoomOut = () => {
    map.zoomOut();
  };

  const handleFullscreen = () => {
    const container = map.getContainer();
    if (container.requestFullscreen) {
      container.requestFullscreen();
    }
  };

  return (
    <div className="absolute top-24 right-4 z-40 flex flex-col gap-2">
      <button
        onClick={handleZoomIn}
        className="w-10 h-10 bg-white/90 hover:bg-white rounded-lg shadow-lg flex items-center justify-center text-gray-800 transition-all hover:scale-110"
        aria-label="Zoom in"
      >
        <ZoomIn className="h-5 w-5" />
      </button>
      <button
        onClick={handleZoomOut}
        className="w-10 h-10 bg-white/90 hover:bg-white rounded-lg shadow-lg flex items-center justify-center text-gray-800 transition-all hover:scale-110"
        aria-label="Zoom out"
      >
        <ZoomOut className="h-5 w-5" />
      </button>
      <button
        onClick={handleFullscreen}
        className="w-10 h-10 bg-white/90 hover:bg-white rounded-lg shadow-lg flex items-center justify-center text-gray-800 transition-all hover:scale-110"
        aria-label="Fullscreen"
      >
        <Maximize2 className="h-5 w-5" />
      </button>
    </div>
  );
}

export default function MapView({ 
  center = [40.7128, -74.006], // Default to NYC for better demo
  zoom = 12,
  className = "",
  sourceLocation = null,
  destinationLocation = null,
  routeCoordinates = null,
  onMapCenterChange
}: MapViewProps) {
  
  const handleMapCenterChange = (lat: number, lon: number) => {
    onMapCenterChange?.(lat, lon);
  };
  
  // Memoize route options for performance - brighter and more visible
  const routeOptions = useMemo(() => ({
    color: "#00ff00",
    weight: 8,
    opacity: 1,
    lineCap: "round" as const,
    lineJoin: "round" as const,
    dashArray: undefined,
  }), []);

  // Glow effect for green corridor - brighter and more visible
  const routeGlowOptions = useMemo(() => ({
    color: "#00ff00",
    weight: 16,
    opacity: 0.4,
    lineCap: "round" as const,
    lineJoin: "round" as const,
  }), []);

  return (
    <div className="relative w-full h-full">
      <style>{`
        .leaflet-tile {
          filter: brightness(1.2) contrast(1.1) saturate(1.1);
        }
      `}</style>
      <MapContainer
        center={center}
        zoom={zoom}
        className={`w-full h-full ${className}`}
        zoomControl={false}
        attributionControl={false}
      >
      {/* Bright Satellite Layer */}
      <TileLayer
        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        attribution='&copy; Esri, DigitalGlobe, Earthstar Geographics'
        maxZoom={18}
        className="brightness-125"
      />
      
      {/* Street Labels Layer */}
      <TileLayer
        url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
        attribution='&copy; Esri'
        maxZoom={18}
        opacity={0.6}
      />
      
      {/* Traffic Congestion Layer */}
      {routeCoordinates && <TrafficLayer routeCoordinates={routeCoordinates} />}
      
      {/* Emergency Alerts Layer */}
      {routeCoordinates && <EmergencyAlertsLayer routeCoordinates={routeCoordinates} />}
      
      <MapController 
        center={center} 
        zoom={zoom}
        sourceLocation={sourceLocation}
        destinationLocation={destinationLocation}
        routeCoordinates={routeCoordinates}
        onMapCenterChange={handleMapCenterChange}
      />
      
      {/* Route polyline with glow effect */}
      {routeCoordinates && routeCoordinates.length > 0 && (
        <>
          {/* Glow layer */}
          <Polyline positions={routeCoordinates} pathOptions={routeGlowOptions} />
          {/* Main route */}
          <Polyline positions={routeCoordinates} pathOptions={routeOptions} />
        </>
      )}
      
      {/* Source marker */}
      {sourceLocation && (
        <Marker 
          position={[sourceLocation.lat, sourceLocation.lon]} 
          icon={sourceIcon}
        >
          <Popup>
            <div className="text-sm">
              <strong className="text-emerald-600">Source</strong>
              <p className="text-xs mt-1 max-w-[200px]">{sourceLocation.name}</p>
            </div>
          </Popup>
        </Marker>
      )}
      
      {/* Destination marker */}
      {destinationLocation && (
        <Marker 
          position={[destinationLocation.lat, destinationLocation.lon]} 
          icon={destinationIcon}
        >
          <Popup>
            <div className="text-sm">
              <strong className="text-red-600">Destination</strong>
              <p className="text-xs mt-1 max-w-[200px]">{destinationLocation.name}</p>
            </div>
          </Popup>
        </Marker>
      )}
      </MapContainer>
    </div>
  );
}
