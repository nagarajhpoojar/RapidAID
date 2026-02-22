import { useState } from "react";
import { 
  Route, 
  Zap, 
  Clock, 
  Ambulance,
  Flame,
  Shield,
  ChevronRight,
  Loader2,
  AlertCircle
} from "lucide-react";
import { Button } from "@/react-app/components/ui/button";
import { Badge } from "@/react-app/components/ui/badge";
import { cn } from "@/react-app/lib/utils";
import LocationInput from "./LocationInput";
import { useGeocoding, GeocodingResult } from "@/react-app/hooks/useGeocoding";
import { RouteData } from "@/react-app/hooks/useRouting";

export interface LocationData {
  name: string;
  lat: number;
  lon: number;
}

interface ControlPanelProps {
  onCalculateRoute: (
    source: LocationData,
    destination: LocationData,
    vehicleType: string
  ) => void;
  isCalculating?: boolean;
  routeData?: RouteData | null;
  onSourceChange?: (location: LocationData | null) => void;
  onDestinationChange?: (location: LocationData | null) => void;
}

const vehicleTypes = [
  { id: "ambulance", icon: Ambulance, label: "Ambulance", color: "bg-red-500" },
  { id: "fire", icon: Flame, label: "Fire Engine", color: "bg-orange-500" },
  { id: "police", icon: Shield, label: "Police", color: "bg-blue-500" },
];

export default function ControlPanel({ 
  onCalculateRoute, 
  isCalculating = false,
  routeData = null,
  onSourceChange,
  onDestinationChange
}: ControlPanelProps) {
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState("ambulance");
  const [sourceLocation, setSourceLocation] = useState<LocationData | null>(null);
  const [destinationLocation, setDestinationLocation] = useState<LocationData | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  
  const sourceGeocoding = useGeocoding();
  const destGeocoding = useGeocoding();
  
  const handleSourceChange = (value: string) => {
    setSource(value);
    setSourceLocation(null);
    onSourceChange?.(null);
    sourceGeocoding.search(value);
  };
  
  const handleDestinationChange = (value: string) => {
    setDestination(value);
    setDestinationLocation(null);
    onDestinationChange?.(null);
    destGeocoding.search(value);
  };
  
  const handleSelectSourceSuggestion = (result: GeocodingResult) => {
    const location = {
      name: result.displayName,
      lat: result.lat,
      lon: result.lon,
    };
    setSource(result.displayName.split(",")[0]);
    setSourceLocation(location);
    onSourceChange?.(location);
  };
  
  const handleSelectDestSuggestion = (result: GeocodingResult) => {
    const location = {
      name: result.displayName,
      lat: result.lat,
      lon: result.lon,
    };
    setDestination(result.displayName.split(",")[0]);
    setDestinationLocation(location);
    onDestinationChange?.(location);
  };
  
  const handleUseCurrentLocation = async () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    
    setIsGettingLocation(true);
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const address = await sourceGeocoding.reverseGeocode(latitude, longitude);
        const location = {
          name: address || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
          lat: latitude,
          lon: longitude,
        };
        setSource(address ? address.split(",")[0] : "Current Location");
        setSourceLocation(location);
        onSourceChange?.(location);
        setIsGettingLocation(false);
      },
      (error) => {
        console.error("Geolocation error:", error);
        alert("Unable to get your location. Please enter it manually.");
        setIsGettingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };
  
  const handleCalculate = () => {
    if (sourceLocation && destinationLocation) {
      onCalculateRoute(sourceLocation, destinationLocation, selectedVehicle);
    }
  };
  
  const canCalculate = sourceLocation && destinationLocation && !isCalculating;
  
  return (
    <div className="w-full lg:w-96 bg-card/95 backdrop-blur-xl border-l border-border flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2 mb-1">
          <Route className="h-5 w-5 text-emerald-500" />
          <h2 className="font-semibold">Emergency Route Planning</h2>
        </div>
        <p className="text-xs text-muted-foreground">
          Calculate the fastest green corridor route
        </p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Vehicle Type Selection */}
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">
            Vehicle Type
          </label>
          <div className="grid grid-cols-3 gap-2">
            {vehicleTypes.map((vehicle) => (
              <button
                key={vehicle.id}
                onClick={() => setSelectedVehicle(vehicle.id)}
                className={cn(
                  "flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all",
                  selectedVehicle === vehicle.id
                    ? "border-emerald-500 bg-emerald-500/10"
                    : "border-border hover:border-muted-foreground/30 bg-muted/30"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center",
                  vehicle.color
                )}>
                  <vehicle.icon className="h-4 w-4 text-white" />
                </div>
                <span className="text-[10px] font-medium">{vehicle.label}</span>
              </button>
            ))}
          </div>
        </div>
        
        {/* Location Inputs */}
        <div className="space-y-3">
          <LocationInput
            type="source"
            value={source}
            onChange={handleSourceChange}
            onUseCurrentLocation={handleUseCurrentLocation}
            suggestions={sourceGeocoding.results.map(r => r.displayName)}
            onSelectSuggestion={(_, index) => {
              if (sourceGeocoding.results[index]) {
                handleSelectSourceSuggestion(sourceGeocoding.results[index]);
              }
            }}
            isLoading={sourceGeocoding.isLoading || isGettingLocation}
            isSelected={!!sourceLocation}
          />
          
          {/* Connector line */}
          <div className="flex items-center gap-3 px-3">
            <div className="w-10 flex justify-center">
              <div className="w-0.5 h-6 bg-gradient-to-b from-emerald-500 to-red-500 rounded-full" />
            </div>
            <div className="flex-1 border-t border-dashed border-border" />
          </div>
          
          <LocationInput
            type="destination"
            value={destination}
            onChange={handleDestinationChange}
            suggestions={destGeocoding.results.map(r => r.displayName)}
            onSelectSuggestion={(_, index) => {
              if (destGeocoding.results[index]) {
                handleSelectDestSuggestion(destGeocoding.results[index]);
              }
            }}
            isLoading={destGeocoding.isLoading}
            isSelected={!!destinationLocation}
          />
        </div>
        
        {/* Calculate Button */}
        <Button
          onClick={handleCalculate}
          disabled={!canCalculate}
          className="w-full h-12 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-semibold shadow-lg glow-green disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isCalculating ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Calculating Route...
            </>
          ) : (
            <>
              <Zap className="h-5 w-5 mr-2" />
              Generate Green Corridor
            </>
          )}
        </Button>
        
        {!sourceLocation && source.length > 0 && (
          <p className="text-xs text-amber-500 text-center">
            Select a location from the suggestions
          </p>
        )}
        
        {routeData && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <Badge className="bg-emerald-500/20 text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/30">
              Route Calculated
            </Badge>
            <p className="text-xs text-emerald-600 font-medium">Check details below ↓</p>
          </div>
        )}
      </div>
    </div>
  );
}
