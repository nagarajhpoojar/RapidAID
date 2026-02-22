import { useState, useCallback } from "react";
import Header from "@/react-app/components/Header";
import Sidebar from "@/react-app/components/Sidebar";
import MapView from "@/react-app/components/MapView";
import ControlPanel, { LocationData } from "@/react-app/components/ControlPanel";
import StatsBar from "@/react-app/components/StatsBar";
import RouteDetails from "@/react-app/components/RouteDetails";
import AlertContainer, { AlertMessage } from "@/react-app/components/Alert";
import { useRouting, formatDistance, formatDuration, RouteData } from "@/react-app/hooks/useRouting";

export default function HomePage() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sourceLocation, setSourceLocation] = useState<LocationData | null>(null);
  const [destinationLocation, setDestinationLocation] = useState<LocationData | null>(null);
  const [routeCoordinates, setRouteCoordinates] = useState<[number, number][] | null>(null);
  const [routeData, setRouteData] = useState<RouteData | null>(null);
  const [alerts, setAlerts] = useState<AlertMessage[]>([]);
  const [estimatedArrivalTime, setEstimatedArrivalTime] = useState<string>("");
  
  const { calculateRoute, isLoading: isCalculating, error: routeError } = useRouting();

  const addAlert = useCallback((alert: Omit<AlertMessage, "id">) => {
    const id = `${Date.now()}-${Math.random()}`;
    setAlerts((prev) => [...prev, { ...alert, id }]);
  }, []);

  const removeAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const calculateEstimatedArrivalTime = (durationSeconds: number) => {
    const now = new Date();
    const arrivalTime = new Date(now.getTime() + durationSeconds * 1000);
    return arrivalTime.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };
  
  const handleCalculateRoute = async (
    source: LocationData,
    destination: LocationData,
    vehicleType: string
  ) => {
    setRouteData(null);
    setRouteCoordinates(null);
    setEstimatedArrivalTime("");
    
    addAlert({
      type: "info",
      title: "Calculating Route",
      message: `Finding optimal ${vehicleType} route...`,
    });
    
    const route = await calculateRoute(
      source.lat,
      source.lon,
      destination.lat,
      destination.lon
    );
    
    if (route) {
      setRouteCoordinates(route.coordinates);
      setRouteData(route);
      
      const eta = calculateEstimatedArrivalTime(route.duration);
      setEstimatedArrivalTime(eta);
      
      addAlert({
        type: "success",
        title: "Route Calculated Successfully",
        message: `Distance: ${formatDistance(route.distance)} | ETA: ${eta}`,
        duration: 5000,
      });
    } else {
      addAlert({
        type: "error",
        title: "Route Calculation Failed",
        message: routeError || "Unable to calculate route. Please try again.",
      });
    }
  };
  
  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
      <AlertContainer alerts={alerts} onDismiss={removeAlert} />
      
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          activeSection={activeSection}
          onSectionChange={setActiveSection}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        
        <main className="flex-1 flex flex-col overflow-hidden">
          <StatsBar />
          
          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
            {/* Map Container */}
            <div className="flex-1 relative min-h-[300px] lg:min-h-0">
              <MapView 
                sourceLocation={sourceLocation}
                destinationLocation={destinationLocation}
                routeCoordinates={routeCoordinates}
              />
              
              {/* Map Overlay - Status */}
              <div className="absolute top-4 left-4 flex items-center gap-2 pointer-events-none">
                <div className="glass rounded-xl px-4 py-2 border border-border shadow-lg pointer-events-auto">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-xs font-medium">Live Traffic</span>
                    </div>
                    <div className="w-px h-4 bg-border" />
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-blue-500" />
                      <span className="text-xs font-medium">7 Vehicles Active</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Route Status & ETA */}
              {routeData && (
                <div className="absolute top-20 lg:top-4 lg:left-1/2 lg:-translate-x-1/2 left-4 glass rounded-xl px-4 py-3 border border-emerald-500/30 shadow-lg bg-emerald-500/10 max-w-sm">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 emergency-pulse" />
                      <span className="text-xs font-semibold text-emerald-600">Green Corridor Active</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[10px]">
                      <div>
                        <p className="text-muted-foreground font-semibold mb-1">Distance</p>
                        <p className="font-bold text-emerald-600">{formatDistance(routeData.distance)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground font-semibold mb-1">ETA</p>
                        <p className="font-bold text-emerald-600">{formatDuration(routeData.duration)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground font-semibold mb-1">Arrival</p>
                        <p className="font-bold text-emerald-600">{estimatedArrivalTime}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Map Legend */}
              <div className="absolute bottom-4 left-4 glass rounded-xl p-4 border border-border shadow-lg max-w-sm">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                  Legend
                </p>
                
                {/* Traffic Legend */}
                <div className="mb-4">
                  <p className="text-[9px] font-semibold text-muted-foreground uppercase mb-2">Traffic Status</p>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-emerald-400" />
                      <span className="text-[10px]">Clear</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-yellow-400" />
                      <span className="text-[10px]">Light</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-orange-400" />
                      <span className="text-[10px]">Moderate</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-orange-600" />
                      <span className="text-[10px]">Heavy</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-red-500" />
                      <span className="text-[10px]">Severe</span>
                    </div>
                  </div>
                </div>
                
                {/* Route Legend */}
                <div className="mb-4 pt-4 border-t border-border">
                  <p className="text-[9px] font-semibold text-muted-foreground uppercase mb-2">Route</p>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-1 rounded-full bg-emerald-400 emergency-pulse" />
                      <span className="text-[10px]">Green Corridor</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span className="text-[10px]">Source</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-red-500" />
                      <span className="text-[10px]">Destination</span>
                    </div>
                  </div>
                </div>
                
                {/* Alert Legend */}
                <div className="pt-4 border-t border-border">
                  <p className="text-[9px] font-semibold text-muted-foreground uppercase mb-2">Alert Severity</p>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-yellow-400" />
                      <span className="text-[10px]">Low</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-orange-400" />
                      <span className="text-[10px]">Medium</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-orange-600" />
                      <span className="text-[10px]">High</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                      <span className="text-[10px]">Critical</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Control & Route Details Panel */}
            <div className="w-full lg:w-96 bg-card/95 backdrop-blur-xl border-l border-border flex flex-col h-full overflow-hidden">
              <div className="flex-1 flex flex-col overflow-hidden">
                <ControlPanel
                  onCalculateRoute={handleCalculateRoute}
                  isCalculating={isCalculating}
                  routeData={routeData}
                  onSourceChange={setSourceLocation}
                  onDestinationChange={setDestinationLocation}
                />
              </div>
              
              {/* Route Details */}
              {routeData && (
                <div className="border-t border-border p-4 overflow-y-auto">
                  <RouteDetails
                    distance={formatDistance(routeData.distance)}
                    duration={formatDuration(routeData.duration)}
                    normalDuration={formatDuration(routeData.duration * 1.4)} // Simulate 40% slower without green corridor
                    estimatedArrivalTime={estimatedArrivalTime}
                    instructions={routeData.instructions}
                  />
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
