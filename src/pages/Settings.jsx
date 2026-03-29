import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/lib/base44";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Settings as SettingsIcon, Save, Wifi, Clock } from "lucide-react";
import { toast } from "sonner";

export default function Settings() {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    esp32_ssid: "",
    default_bell_duration: "5",
  });

  const { data: configs, isLoading } = useQuery({
    queryKey: ["configs"],
    queryFn: base44.configs.getAll,
  });

  useEffect(() => {
    if (configs) {
      setFormData({
        esp32_ssid: configs.find(c => c.config_key === "esp32_ssid")?.config_value || "",
        default_bell_duration: configs.find(c => c.config_key === "default_bell_duration")?.config_value || "5",
      });
    }
  }, [configs]);

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      await base44.configs.update("esp32_ssid", data.esp32_ssid);
      await base44.configs.update("default_bell_duration", data.default_bell_duration);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["configs"]);
      toast.success("Settings saved successfully");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  if (isLoading) return <div className="p-8 text-center text-neutral-500">Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
          <SettingsIcon className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">System Settings</h1>
          <p className="text-sm text-neutral-500 mt-1">Configure global parameters for the bell system.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden">
        <div className="p-6 space-y-8">
          
          {/* Network Settings */}
          <section>
            <h3 className="text-lg font-semibold text-neutral-800 flex items-center gap-2 mb-4">
              <Wifi className="w-5 h-5 text-neutral-400" />
              Network Configuration
            </h3>
            <div className="space-y-4 max-w-md">
              <div className="space-y-2">
                <Label htmlFor="esp32_ssid">ESP32 WiFi SSID</Label>
                <Input
                  id="esp32_ssid"
                  value={formData.esp32_ssid}
                  onChange={(e) => setFormData({ ...formData, esp32_ssid: e.target.value })}
                  placeholder="e.g., College_WiFi_Main"
                />
                <p className="text-xs text-neutral-500">The network name the ESP32 hardware connects to.</p>
              </div>
            </div>
          </section>

          <hr className="border-neutral-100" />

          {/* Bell Settings */}
          <section>
            <h3 className="text-lg font-semibold text-neutral-800 flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-neutral-400" />
              Bell Defaults
            </h3>
            <div className="space-y-4 max-w-md">
              <div className="space-y-2">
                <Label htmlFor="default_bell_duration">Default Duration (seconds)</Label>
                <Input
                  id="default_bell_duration"
                  type="number"
                  min="1"
                  max="60"
                  value={formData.default_bell_duration}
                  onChange={(e) => setFormData({ ...formData, default_bell_duration: e.target.value })}
                />
                <p className="text-xs text-neutral-500">The default ringing duration for new bell schedules.</p>
              </div>
            </div>
          </section>

        </div>
        
        <div className="bg-neutral-50 p-4 border-t border-neutral-200 flex justify-end">
          <Button type="submit" disabled={updateMutation.isPending} className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
            {updateMutation.isPending ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Configuration
          </Button>
        </div>
      </form>
    </div>
  );
}
