import { useState } from "react";
import { ChevronDown, Route, Clock, MapPin } from "lucide-react";
import { RouteInstruction } from "@/react-app/hooks/useRouting";
import { cn } from "@/react-app/lib/utils";

interface RouteDetailsProps {
  distance: string;
  duration: string;
  normalDuration: string;
  estimatedArrivalTime: string;
  instructions?: RouteInstruction[];
}

export default function RouteDetails({
  distance,
  duration,
  normalDuration,
  estimatedArrivalTime,
  instructions = [],
}: RouteDetailsProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="glass rounded-xl border border-border shadow-xl overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-muted/30 transition-colors"
      >
        <div className="flex items-center gap-3 flex-1">
          <Route className="h-5 w-5 text-emerald-500" />
          <div className="text-left flex-1">
            <p className="text-sm font-semibold">Route Details</p>
            <p className="text-xs text-muted-foreground">{distance} • {duration}</p>
          </div>
        </div>
        {instructions.length > 0 && (
          <div className={cn(
            "transition-transform",
            isExpanded ? "rotate-180" : ""
          )}>
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </div>
        )}
      </button>

      {/* Expanded Content */}
      {isExpanded && (
        <>
          <div className="border-t border-border p-4 space-y-4">
            {/* ETA Section */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Clock className="h-3.5 w-3.5" />
                  <span className="text-[10px] uppercase font-semibold">Normal Time</span>
                </div>
                <p className="text-base font-bold">{normalDuration}</p>
              </div>
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                <div className="flex items-center gap-2 text-emerald-600 mb-1">
                  <MapPin className="h-3.5 w-3.5" />
                  <span className="text-[10px] uppercase font-semibold">ETA</span>
                </div>
                <p className="text-base font-bold text-emerald-600">{estimatedArrivalTime}</p>
              </div>
            </div>

            {/* Turn-by-turn instructions */}
            {instructions.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase text-muted-foreground">
                  Directions ({instructions.length} steps)
                </p>
                <div className="max-h-96 overflow-y-auto space-y-2">
                  {instructions.map((instruction, index) => (
                    <div
                      key={index}
                      className="flex gap-3 p-2.5 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex-shrink-0">
                        <div className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
                          <span className="text-xs font-bold text-emerald-600">
                            {index + 1}
                          </span>
                        </div>
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-medium line-clamp-2">{instruction.text}</p>
                        <div className="flex items-center gap-2 mt-1 text-[11px] text-muted-foreground">
                          <span>{(instruction.distance / 1000).toFixed(2)} km</span>
                          <span>•</span>
                          <span>{Math.round(instruction.duration)} sec</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
