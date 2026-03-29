import { useState, useEffect } from "react";
import { format, parse, isBefore, isAfter } from "date-fns";
import { Bell, CheckCircle2, Clock, CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";

export default function TodayScheduleList({ bells }) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000); // Update every 10s
    return () => clearInterval(timer);
  }, []);

  const todayStr = format(now, "EEE");
  
  const todayBells = bells
    .filter(b => b.is_enabled && b.days.includes(todayStr))
    .map(b => {
      const time = new Date(now);
      time.setHours(b.hour, b.minute, 0, 0);
      return { ...b, time };
    })
    .sort((a, b) => a.time - b.time);

  if (todayBells.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-200 flex flex-col items-center justify-center h-full text-center">
        <div className="w-16 h-16 bg-neutral-50 rounded-full flex items-center justify-center mb-4">
          <CalendarDays className="w-8 h-8 text-neutral-300" />
        </div>
        <h3 className="text-lg font-semibold text-neutral-800">No Bells Scheduled</h3>
        <p className="text-sm text-neutral-500 mt-1">There are no bells set for today.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-200 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-neutral-800 flex items-center gap-2">
          <Clock className="w-5 h-5 text-neutral-400" />
          Today's Schedule
        </h3>
        <div className="text-sm font-medium text-neutral-500">
          {todayBells.length} Bells
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 -mr-2 space-y-4">
        {todayBells.map((bell, index) => {
          const isPast = isBefore(bell.time, now);
          const isNext = !isPast && (index === 0 || isBefore(todayBells[index - 1].time, now));

          return (
            <div 
              key={bell.id}
              className={cn(
                "flex items-center p-4 rounded-xl border transition-colors",
                isPast ? "bg-neutral-50 border-transparent opacity-60" : 
                isNext ? "bg-blue-50 border-blue-200 shadow-sm" : 
                "bg-white border-neutral-100"
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center mr-4 shrink-0",
                isPast ? "bg-neutral-200 text-neutral-500" :
                isNext ? "bg-blue-100 text-blue-600" :
                "bg-neutral-100 text-neutral-400"
              )}>
                {isPast ? <CheckCircle2 className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h4 className={cn(
                    "font-semibold truncate",
                    isPast ? "text-neutral-600 line-through" : "text-neutral-900"
                  )}>
                    {bell.label}
                  </h4>
                  <span className={cn(
                    "font-mono font-bold ml-2 shrink-0",
                    isPast ? "text-neutral-500" : "text-neutral-900"
                  )}>
                    {format(bell.time, "HH:mm")}
                  </span>
                </div>
                <div className="flex items-center text-xs font-medium">
                  <span className={cn(
                    "uppercase tracking-wider",
                    bell.schedule_type === 'exam' ? "text-purple-600" : "text-neutral-500"
                  )}>
                    {bell.schedule_type}
                  </span>
                  <span className="mx-2 text-neutral-300">•</span>
                  <span className="text-neutral-500">{bell.duration}s</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
