import { useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/lib/base44";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Power, Umbrella, GraduationCap, Play, Settings } from "lucide-react";

export default function QuickControls({ configs }) {
  const queryClient = useQueryClient();

  const systemActive = configs?.find((c) => c.config_key === "system_active")?.config_value === "true";
  const holidayMode = configs?.find((c) => c.config_key === "holiday_mode")?.config_value === "true";
  const examMode = configs?.find((c) => c.config_key === "exam_mode")?.config_value === "true";

  const updateConfigMutation = useMutation({
    mutationFn: ({ key, value }) => base44.configs.update(key, value),
    onSuccess: () => queryClient.invalidateQueries(["configs"]),
  });

  const ringBellMutation = useMutation({
    mutationFn: () => base44.system.ringNow(5),
    onSuccess: () => queryClient.invalidateQueries(["logs"]),
  });

  const handleToggle = (key, currentValue) => {
    updateConfigMutation.mutate({ key, value: currentValue ? "false" : "true" });
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-200 flex flex-col justify-between h-full">
      <h3 className="text-lg font-semibold text-neutral-800 mb-6 flex items-center gap-2">
        <Settings className="w-5 h-5 text-neutral-400" />
        Quick Controls
      </h3>

      <div className="space-y-6 flex-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${systemActive ? 'bg-green-100 text-green-600' : 'bg-neutral-100 text-neutral-400'}`}>
              <Power className="w-5 h-5" />
            </div>
            <div>
              <Label htmlFor="system-active" className="text-sm font-medium text-neutral-900">System Active</Label>
              <p className="text-xs text-neutral-500">Master switch for all bells</p>
            </div>
          </div>
          <Switch
            id="system-active"
            checked={systemActive}
            onCheckedChange={() => handleToggle("system_active", systemActive)}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${holidayMode ? 'bg-orange-100 text-orange-600' : 'bg-neutral-100 text-neutral-400'}`}>
              <Umbrella className="w-5 h-5" />
            </div>
            <div>
              <Label htmlFor="holiday-mode" className="text-sm font-medium text-neutral-900">Holiday Mode</Label>
              <p className="text-xs text-neutral-500">Suspend normal schedule</p>
            </div>
          </div>
          <Switch
            id="holiday-mode"
            checked={holidayMode}
            onCheckedChange={() => handleToggle("holiday_mode", holidayMode)}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${examMode ? 'bg-purple-100 text-purple-600' : 'bg-neutral-100 text-neutral-400'}`}>
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <Label htmlFor="exam-mode" className="text-sm font-medium text-neutral-900">Exam Mode</Label>
              <p className="text-xs text-neutral-500">Use exam schedule</p>
            </div>
          </div>
          <Switch
            id="exam-mode"
            checked={examMode}
            onCheckedChange={() => handleToggle("exam_mode", examMode)}
          />
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-neutral-100">
        <Button
          onClick={() => ringBellMutation.mutate()}
          disabled={ringBellMutation.isPending}
          className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95"
        >
          {ringBellMutation.isPending ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Play className="w-5 h-5 fill-current" />
              Ring Bell Now
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
