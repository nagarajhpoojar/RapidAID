import { useState } from "react";
import { MapPin, Navigation, Crosshair, Search, X, Check, Loader2 } from "lucide-react";
import { Input } from "@/react-app/components/ui/input";
import { Button } from "@/react-app/components/ui/button";
import { cn } from "@/react-app/lib/utils";

interface LocationInputProps {
  type: "source" | "destination";
  value: string;
  onChange: (value: string) => void;
  onUseCurrentLocation?: () => void;
  placeholder?: string;
  suggestions?: string[];
  onSelectSuggestion?: (suggestion: string, index: number) => void;
  isLoading?: boolean;
  isSelected?: boolean;
}

export default function LocationInput({
  type,
  value,
  onChange,
  onUseCurrentLocation,
  placeholder,
  suggestions = [],
  onSelectSuggestion,
  isLoading = false,
  isSelected = false
}: LocationInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  
  const isSource = type === "source";
  
  // Truncate long suggestions for display
  const truncateSuggestion = (text: string, maxLength: number = 60) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };
  
  return (
    <div className="relative">
      <div className={cn(
        "flex items-center gap-3 p-3 rounded-xl border transition-all",
        isSelected && "border-emerald-500/50 bg-emerald-500/5",
        isFocused && !isSelected && "border-emerald-500 ring-2 ring-emerald-500/20 bg-card",
        !isFocused && !isSelected && "border-border bg-card/50 hover:bg-card"
      )}>
        <div className={cn(
          "w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 relative",
          isSource 
            ? "bg-emerald-500/10 text-emerald-500" 
            : "bg-red-500/10 text-red-500"
        )}>
          {isSource ? (
            <Navigation className="h-5 w-5" />
          ) : (
            <MapPin className="h-5 w-5" />
          )}
          {isSelected && (
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center">
              <Check className="h-2.5 w-2.5 text-white" />
            </div>
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            {isSource ? "Source Location" : "Destination"}
          </label>
          <div className="flex items-center gap-2">
            <Input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setTimeout(() => setIsFocused(false), 200)}
              placeholder={placeholder || (isSource ? "Search any address worldwide..." : "Enter destination address...")}
              className="border-0 p-0 h-auto text-sm font-medium bg-transparent focus-visible:ring-0 placeholder:text-muted-foreground/50"
            />
            {isLoading && (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            )}
            {value && !isLoading && (
              <button 
                onClick={() => onChange("")}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
        
        {isSource && onUseCurrentLocation && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onUseCurrentLocation}
            className="flex-shrink-0 text-xs gap-1.5"
            disabled={isLoading}
          >
            <Crosshair className={cn("h-3.5 w-3.5", isLoading && "animate-spin")} />
            <span className="hidden sm:inline">GPS</span>
          </Button>
        )}
      </div>
      
      {/* Suggestions dropdown */}
      {isFocused && suggestions.length > 0 && !isSelected && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden max-h-[300px] overflow-y-auto">
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              onClick={() => {
                onSelectSuggestion?.(suggestion, index);
                setIsFocused(false);
              }}
              className="w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-muted transition-colors border-b border-border last:border-0"
            >
              <Search className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
              <span className="text-sm leading-tight">{truncateSuggestion(suggestion)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
