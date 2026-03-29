import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/lib/base44";
import LiveClock from "@/components/dashboard/LiveClock";
import NextBellCard from "@/components/dashboard/NextBellCard";
import QuickControls from "@/components/dashboard/QuickControls";
import TodayScheduleList from "@/components/dashboard/TodayScheduleList";
import StatusCard from "@/components/dashboard/StatusCard";
import { AlertTriangle, Bell, CalendarDays, GraduationCap, Umbrella } from "lucide-react";
import { format } from "date-fns";

export default function Dashboard() {
  const { data: configs } = useQuery({
    queryKey: ["configs"],
    queryFn: base44.configs.getAll,
  });

  const { data: bells } = useQuery({
    queryKey: ["bells"],
    queryFn: base44.bells.getAll,
  });

  const { data: holidays } = useQuery({
    queryKey: ["holidays"],
    queryFn: base44.holidays.getAll,
  });

  const { data: logs } = useQuery({
    queryKey: ["logs"],
    queryFn: base44.logs.getAll,
  });

  if (!configs || !bells || !holidays || !logs) {
    return <div className="flex items-center justify-center h-full">Loading...</div>;
  }

  const systemActive = configs.find((c) => c.config_key === "system_active")?.config_value === "true";
  const holidayMode = configs.find((c) => c.config_key === "holiday_mode")?.config_value === "true";
  const examMode = configs.find((c) => c.config_key === "exam_mode")?.config_value === "true";

  const todayStr = format(new Date(), "yyyy-MM-dd");
  const isActualHoliday = holidays.some(h => h.date === todayStr);

  const normalBellsCount = bells.filter(b => b.schedule_type === "normal" && b.is_enabled).length;
  const examBellsCount = bells.filter(b => b.schedule_type === "exam" && b.is_enabled).length;
  
  const todayLogsCount = logs.filter(l => l.rang_at.startsWith(todayStr)).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Status Banner */}
      {(!systemActive || holidayMode || examMode || isActualHoliday) && (
        <div className={`p-4 rounded-xl border flex items-center gap-3 shadow-sm ${
          !systemActive ? "bg-red-50 border-red-200 text-red-800" :
          holidayMode || isActualHoliday ? "bg-orange-50 border-orange-200 text-orange-800" :
          "bg-purple-50 border-purple-200 text-purple-800"
        }`}>
          <AlertTriangle className="w-6 h-6 shrink-0" />
          <div className="flex-1">
            <h3 className="font-semibold">
              {!systemActive ? "System is Inactive" :
               holidayMode ? "Holiday Mode is Active" :
               isActualHoliday ? "Today is a Holiday" :
               "Exam Mode is Active"}
            </h3>
            <p className="text-sm opacity-90">
              {!systemActive ? "No bells will ring until the system is reactivated." :
               holidayMode || isActualHoliday ? "Normal bell schedule is suspended." :
               "Only exam bells will ring today."}
            </p>
          </div>
        </div>
      )}

      {/* Top Row: Clock, Next Bell, Quick Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <LiveClock />
        <NextBellCard bells={bells} />
        <QuickControls configs={configs} />
      </div>

      {/* Middle Row: Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatusCard 
          title="Normal Bells" 
          value={normalBellsCount} 
          icon={Bell} 
          colorClass="bg-blue-100 text-blue-600" 
          trend="Active Schedule"
        />
        <StatusCard 
          title="Exam Bells" 
          value={examBellsCount} 
          icon={GraduationCap} 
          colorClass="bg-purple-100 text-purple-600" 
          trend="Active Schedule"
        />
        <StatusCard 
          title="Holidays" 
          value={holidays.length} 
          icon={Umbrella} 
          colorClass="bg-orange-100 text-orange-600" 
          trend="Total Configured"
        />
        <StatusCard 
          title="Bells Rang Today" 
          value={todayLogsCount} 
          icon={CalendarDays} 
          colorClass="bg-green-100 text-green-600" 
          trend="Total Triggers"
        />
      </div>

      {/* Bottom Row: Today's Schedule */}
      <div className="h-[400px]">
        <TodayScheduleList bells={bells} />
      </div>
    </div>
  );
}
