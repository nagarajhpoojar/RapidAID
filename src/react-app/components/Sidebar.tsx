import { 
  Map, 
  Navigation, 
  AlertTriangle, 
  Radio, 
  BarChart3,
  Truck,
  Shield,
  Flame,
  Ambulance,
  X
} from "lucide-react";
import { Button } from "@/react-app/components/ui/button";
import { cn } from "@/react-app/lib/utils";

interface SidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

const navItems = [
  { id: "dashboard", icon: Map, label: "Dashboard" },
  { id: "routing", icon: Navigation, label: "Route Planning" },
  { id: "alerts", icon: AlertTriangle, label: "Alerts" },
  { id: "tracking", icon: Radio, label: "Live Tracking" },
  { id: "analytics", icon: BarChart3, label: "Analytics" },
];

const vehicleTypes = [
  { id: "ambulance", icon: Ambulance, label: "Ambulances", count: 12, color: "text-red-500" },
  { id: "fire", icon: Flame, label: "Fire Engines", count: 8, color: "text-orange-500" },
  { id: "police", icon: Shield, label: "Police Units", count: 24, color: "text-blue-500" },
];

export default function Sidebar({ activeSection, onSectionChange, isOpen, onClose }: SidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      <aside className={cn(
        "fixed lg:static inset-y-0 left-0 z-50 w-64 bg-card border-r border-border flex flex-col transition-transform duration-300 lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* Mobile close button */}
        <div className="lg:hidden flex justify-end p-2">
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-3">
            Navigation
          </p>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onSectionChange(item.id);
                onClose();
              }}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                activeSection === item.id
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </button>
          ))}
        </nav>
        
        <div className="p-4 border-t border-border">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-3">
            Active Vehicles
          </p>
          <div className="space-y-2">
            {vehicleTypes.map((vehicle) => (
              <div
                key={vehicle.id}
                className="flex items-center justify-between px-3 py-2 rounded-lg bg-muted/50"
              >
                <div className="flex items-center gap-2">
                  <vehicle.icon className={cn("h-4 w-4", vehicle.color)} />
                  <span className="text-sm">{vehicle.label}</span>
                </div>
                <span className="text-sm font-semibold">{vehicle.count}</span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="p-4 border-t border-border">
          <div className="p-3 rounded-lg bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 border border-emerald-500/20">
            <div className="flex items-center gap-2 mb-2">
              <Truck className="h-4 w-4 text-emerald-500" />
              <span className="text-sm font-medium">Active Dispatches</span>
            </div>
            <p className="text-2xl font-bold text-emerald-500">7</p>
            <p className="text-xs text-muted-foreground mt-1">
              2 en route • 5 at scene
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
