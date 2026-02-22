import { Activity, Clock, AlertTriangle, CheckCircle } from "lucide-react";

const stats = [
  {
    id: "active",
    label: "Active Routes",
    value: "7",
    change: "+2 from last hour",
    icon: Activity,
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
  },
  {
    id: "avg-time",
    label: "Avg Response Time",
    value: "4.2 min",
    change: "-18% improvement",
    icon: Clock,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
  },
  {
    id: "incidents",
    label: "Active Incidents",
    value: "3",
    change: "2 high priority",
    icon: AlertTriangle,
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
  },
  {
    id: "cleared",
    label: "Routes Cleared",
    value: "24",
    change: "Today",
    icon: CheckCircle,
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
  },
];

export default function StatsBar() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 p-4 bg-card/50 border-b border-border">
      {stats.map((stat) => (
        <div
          key={stat.id}
          className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border hover:border-muted-foreground/30 transition-colors"
        >
          <div className={`w-10 h-10 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
            <stat.icon className={`h-5 w-5 ${stat.color}`} />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground truncate">{stat.label}</p>
            <p className="text-lg font-bold">{stat.value}</p>
            <p className="text-[10px] text-muted-foreground truncate">{stat.change}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
