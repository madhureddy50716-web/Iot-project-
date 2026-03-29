import { cn } from "@/lib/utils";

export default function StatusCard({ title, value, icon: Icon, colorClass, trend }) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-200 flex items-center justify-between">
      <div>
        <h4 className="text-sm font-medium text-neutral-500 uppercase tracking-wider mb-1">
          {title}
        </h4>
        <div className="text-3xl font-bold text-neutral-900">
          {value}
        </div>
        {trend && (
          <div className="text-xs font-medium text-neutral-400 mt-2">
            {trend}
          </div>
        )}
      </div>
      <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center", colorClass)}>
        <Icon className="w-7 h-7" />
      </div>
    </div>
  );
}
