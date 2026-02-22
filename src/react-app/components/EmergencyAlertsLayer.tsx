import { useEffect, useState } from "react";
import { Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { AlertTriangle, AlertCircle } from "lucide-react";

export interface EmergencyAlert {
  id: string;
  lat: number;
  lon: number;
  type: "accident" | "incident" | "hazard" | "obstruction";
  title: string;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  timestamp: Date;
}

interface EmergencyAlertsProps {
  routeCoordinates?: [number, number][] | null;
}

const createAlertIcon = (severity: string) => {
  const colors: Record<string, string> = {
    low: "#ffff00",
    medium: "#ff9900",
    high: "#ff6600",
    critical: "#ff0000",
  };

  return L.divIcon({
    className: "emergency-alert-marker",
    html: `
      <div style="
        width: 44px;
        height: 44px;
        background: ${colors[severity]};
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 0 3px ${colors[severity]}40, 0 4px 12px rgba(0,0,0,0.4);
        border: 2px solid white;
        animation: pulse 2s infinite;
      ">
        <svg viewBox="0 0 24 24" fill="white" style="width: 24px; height: 24px;">
          <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/>
        </svg>
      </div>
      <style>
        @keyframes pulse {
          0% { box-shadow: 0 0 0 3px ${colors[severity]}40, 0 4px 12px rgba(0,0,0,0.4); }
          50% { box-shadow: 0 0 0 8px ${colors[severity]}20, 0 4px 12px rgba(0,0,0,0.4); }
          100% { box-shadow: 0 0 0 3px ${colors[severity]}40, 0 4px 12px rgba(0,0,0,0.4); }
        }
      </style>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -22],
  });
};

export default function EmergencyAlertsLayer({ routeCoordinates }: EmergencyAlertsProps) {
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([]);

  useEffect(() => {
    if (!routeCoordinates || routeCoordinates.length === 0) {
      setAlerts([]);
      return;
    }

    // Simulate emergency alerts along some random points on the route
    const alertCount = Math.random() > 0.6 ? Math.floor(Math.random() * 2) + 1 : 0;
    const newAlerts: EmergencyAlert[] = [];
    const severities: ("low" | "medium" | "high" | "critical")[] = [
      "low",
      "medium",
      "high",
      "critical",
    ];
    const types: ("accident" | "incident" | "hazard" | "obstruction")[] = [
      "accident",
      "incident",
      "hazard",
      "obstruction",
    ];
    const descriptions: Record<string, string[]> = {
      accident: ["Vehicle collision ahead", "Multi-vehicle accident", "Traffic accident reported"],
      incident: [
        "Vehicle breakdown",
        "Road closure",
        "Police activity",
        "Fire department on scene",
      ],
      hazard: ["Debris on road", "Pothole hazard", "Weather hazard", "Pedestrian crossing"],
      obstruction: ["Road work", "Construction", "Parked vehicle blocking lane", "Traffic congestion point"],
    };

    for (let i = 0; i < alertCount; i++) {
      const randomIndex = Math.floor(Math.random() * routeCoordinates.length);
      const coord = routeCoordinates[randomIndex];
      const type = types[Math.floor(Math.random() * types.length)];
      const severity = severities[Math.floor(Math.random() * severities.length)];
      const description = descriptions[type][Math.floor(Math.random() * descriptions[type].length)];

      newAlerts.push({
        id: `alert-${i}-${Date.now()}`,
        lat: coord[0] + (Math.random() - 0.5) * 0.01,
        lon: coord[1] + (Math.random() - 0.5) * 0.01,
        type,
        title: `${type.charAt(0).toUpperCase() + type.slice(1)}: ${severity.toUpperCase()}`,
        description,
        severity,
        timestamp: new Date(Date.now() - Math.random() * 300000), // Random time in last 5 minutes
      });
    }

    setAlerts(newAlerts);
  }, [routeCoordinates]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "low":
        return "text-yellow-600";
      case "medium":
        return "text-orange-600";
      case "high":
        return "text-orange-700";
      case "critical":
        return "text-red-700";
      default:
        return "text-gray-600";
    }
  };

  const formatTime = (date: Date) => {
    const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  return (
    <>
      {alerts.map((alert) => (
        <Marker
          key={alert.id}
          position={[alert.lat, alert.lon]}
          icon={createAlertIcon(alert.severity)}
        >
          <Popup>
            <div className={`text-xs p-3 max-w-xs ${getSeverityColor(alert.severity)}`}>
              <div className="flex items-start gap-2 mb-2">
                {alert.severity === "critical" ? (
                  <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <p className="font-bold">{alert.title}</p>
                  <p className="text-[11px] opacity-75">{alert.description}</p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-current/20">
                <span className="text-[10px] opacity-75">{formatTime(alert.timestamp)}</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold bg-current/10 ${getSeverityColor(
                    alert.severity
                  )}`}
                >
                  {alert.severity.toUpperCase()}
                </span>
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
    </>
  );
}
