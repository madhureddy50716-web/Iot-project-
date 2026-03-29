import { useState, useEffect } from "react";
import { format, differenceInSeconds, parse } from "date-fns";
import { Bell, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export default function NextBellCard({ bells }) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const todayStr = format(now, "EEE");
  
  // Find next bell
  const upcomingBells = bells
    .filter(b => b.is_enabled && b.days.includes(todayStr))
    .map(b => {
      const bellTime = new Date(now);
      bellTime.setHours(b.hour, b.minute, 0, 0);
      return { ...b, time: bellTime };
    })
    .filter(b => b.time > now)
    .sort((a, b) => a.time - b.time);

  const nextBell = upcomingBells[0];

  if (!nextBell) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-200 flex flex-col items-center justify-center h-full text-center">
        <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mb-4">
          <Bell className="w-8 h-8 text-neutral-400" />
        </div>
        <h3 className="text-lg font-semibold text-neutral-800">No More Bells Today</h3>
        <p className="text-sm text-neutral-500 mt-1">Enjoy the rest of your day!</p>
      </div>
    );
  }

  const diffSecs = differenceInSeconds(nextBell.time, now);
  const hours = Math.floor(diffSecs / 3600);
  const minutes = Math.floor((diffSecs % 3600) / 60);
  const seconds = diffSecs % 60;

  const isImminent = diffSecs < 300; // Less than 5 minutes

  // Calculate progress (assuming 45 min class duration for progress bar, just a visual)
  const totalSecs = 45 * 60;
  const progress = Math.max(0, Math.min(100, ((totalSecs - diffSecs) / totalSecs) * 100));

  return (
    <div className={cn(
      "rounded-2xl p-6 shadow-sm border flex flex-col justify-between h-full transition-colors duration-500",
      isImminent ? "bg-red-50 border-red-200" : "bg-white border-neutral-200"
    )}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={cn(
            "w-12 h-12 rounded-xl flex items-center justify-center",
            isImminent ? "bg-red-100 text-red-600 animate-pulse" : "bg-blue-50 text-blue-600"
          )}>
            <Bell className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-neutral-500 uppercase tracking-wider">Next Bell</h3>
            <p className="text-xl font-bold text-neutral-900">{nextBell.label}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-mono font-bold text-neutral-900">
            {format(nextBell.time, "HH:mm")}
          </div>
          <div className="text-xs font-medium text-neutral-500 uppercase">
            {nextBell.schedule_type}
          </div>
        </div>
      </div>

      <div>
        <div className="flex justify-between text-sm font-medium mb-2">
          <span className={cn(isImminent ? "text-red-600" : "text-neutral-600")}>
            Time Remaining
          </span>
          <span className="font-mono text-neutral-900">
            {hours > 0 && `${hours}h `}{minutes}m {seconds}s
          </span>
        </div>
        <div className="h-2 w-full bg-neutral-100 rounded-full overflow-hidden">
          <div 
            className={cn(
              "h-full rounded-full transition-all duration-1000 ease-linear",
              isImminent ? "bg-red-500" : "bg-blue-500"
            )}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
