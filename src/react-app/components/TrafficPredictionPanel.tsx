import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown, Minus, Clock, Activity } from "lucide-react";
import { cn } from "@/react-app/lib/utils";

export default function TrafficPredictionPanel() {
  const [predictions, setPredictions] = useState<Array<{
    time: string;
    level: number;
    trend: "up" | "down" | "stable";
  }>>([]);
  const [currentCongestion, setCurrentCongestion] = useState(0);
  
  useEffect(() => {
    // Initialize with default prediction data
    const defaultPredictions = [
      { time: "Now", level: 45, trend: "stable" as const },
      { time: "15 min", level: 52, trend: "up" as const },
      { time: "30 min", level: 48, trend: "down" as const },
      { time: "1 hour", level: 42, trend: "down" as const },
      { time: "2 hours", level: 35, trend: "down" as const },
    ];
    setPredictions(defaultPredictions);
    setCurrentCongestion(defaultPredictions[0]?.level || 45);
  }, []);
  
  const getCongestionColor = (level: number) => {
    if (level < 30) return "text-emerald-500";
    if (level < 50) return "text-yellow-500";
    if (level < 70) return "text-orange-500";
    return "text-red-500";
  };
  
  const getCongestionBg = (level: number) => {
    if (level < 30) return "bg-emerald-500";
    if (level < 50) return "bg-yellow-500";
    if (level < 70) return "bg-orange-500";
    return "bg-red-500";
  };
  
  const getCongestionLabel = (level: number) => {
    if (level < 30) return "Light";
    if (level < 50) return "Moderate";
    if (level < 70) return "Heavy";
    return "Severe";
  };
  
  const TrendIcon = ({ trend }: { trend: "up" | "down" | "stable" }) => {
    if (trend === "up") return <TrendingUp className="h-3 w-3 text-red-500" />;
    if (trend === "down") return <TrendingDown className="h-3 w-3 text-emerald-500" />;
    return <Minus className="h-3 w-3 text-muted-foreground" />;
  };
  
  return (
    <div className="glass rounded-xl border border-border shadow-xl overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b border-border flex items-center gap-2">
        <Activity className="h-4 w-4 text-emerald-500" />
        <span className="text-xs font-semibold uppercase tracking-wider">Traffic Prediction</span>
      </div>
      
      {/* Current Status */}
      <div className="p-3 border-b border-border">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] text-muted-foreground uppercase font-semibold">Current Congestion</span>
          <span className={cn("text-xs font-semibold", getCongestionColor(currentCongestion))}>
            {getCongestionLabel(currentCongestion)}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div 
                className={cn("h-full rounded-full transition-all duration-500", getCongestionBg(currentCongestion))}
                style={{ width: `${currentCongestion}%` }}
              />
            </div>
          </div>
          <span className={cn("text-lg font-bold", getCongestionColor(currentCongestion))}>
            {currentCongestion}%
          </span>
        </div>
      </div>
      
      {/* Prediction Timeline */}
      <div className="p-3">
        <div className="flex items-center gap-2 mb-2">
          <Clock className="h-3 w-3 text-muted-foreground" />
          <span className="text-[10px] text-muted-foreground uppercase font-semibold">30-Min Intervals</span>
        </div>
        
        <div className="space-y-1.5">
          {predictions.map((pred, index) => (
            <div 
              key={index}
              className={cn(
                "flex items-center gap-2 p-1.5 rounded-lg transition-colors",
                index === 0 && "bg-muted/50"
              )}
            >
              <span className="text-[10px] font-mono text-muted-foreground w-10">
                {pred.time}
              </span>
              <div className="flex-1">
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div 
                    className={cn("h-full rounded-full transition-all", getCongestionBg(pred.level))}
                    style={{ width: `${pred.level}%` }}
                  />
                </div>
              </div>
              <span className={cn("text-[10px] font-semibold w-8 text-right", getCongestionColor(pred.level))}>
                {pred.level}%
              </span>
              <TrendIcon trend={pred.trend} />
            </div>
          ))}
        </div>
      </div>
      
      {/* AI Insight */}
      <div className="p-3 border-t border-border bg-gradient-to-r from-emerald-500/5 to-blue-500/5">
        <div className="flex items-start gap-2">
          <div className="w-5 h-5 rounded-full bg-gradient-to-br from-emerald-500 to-blue-500 flex items-center justify-center flex-shrink-0 mt-0.5">
            <span className="text-[8px] text-white font-bold">AI</span>
          </div>
          <p className="text-[10px] text-muted-foreground leading-relaxed">
            {currentCongestion > 60 
              ? "Heavy traffic detected. Green corridor routing will optimize for emergency vehicles, potentially saving 5-8 minutes."
              : currentCongestion > 40 
              ? "Moderate traffic. Emergency routes are clear with minimal congestion expected."
              : "Traffic is light. Optimal conditions for emergency response with fast route availability."
            }
          </p>
        </div>
      </div>
    </div>
  );
}
