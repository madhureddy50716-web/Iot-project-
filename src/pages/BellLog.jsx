import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/lib/base44";
import { format, parseISO, isToday } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Download, Trash2, Search, Filter, Activity, Clock, PlayCircle, GraduationCap } from "lucide-react";
import { toast } from "sonner";
import StatusCard from "@/components/dashboard/StatusCard";

export default function BellLog() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const { data: logs, isLoading } = useQuery({
    queryKey: ["logs"],
    queryFn: base44.logs.getAll,
  });

  const clearAllMutation = useMutation({
    mutationFn: base44.logs.clearAll,
    onSuccess: () => {
      queryClient.invalidateQueries(["logs"]);
      toast.success("All logs cleared");
    },
  });

  const deleteOldMutation = useMutation({
    mutationFn: base44.logs.deleteOld,
    onSuccess: () => {
      queryClient.invalidateQueries(["logs"]);
    },
  });

  useEffect(() => {
    deleteOldMutation.mutate();
  }, []);

  if (isLoading) return <div className="p-8 text-center text-neutral-500">Loading...</div>;

  const filteredLogs = (logs || [])
    .filter(log => log.bell_label.toLowerCase().includes(searchTerm.toLowerCase()))
    .filter(log => filterType === "all" || log.trigger_type === filterType)
    .sort((a, b) => new Date(b.rang_at) - new Date(a.rang_at));

  const todayLogs = (logs || []).filter(l => isToday(parseISO(l.rang_at))).length;
  const scheduledLogs = (logs || []).filter(l => l.trigger_type === "scheduled").length;
  const manualLogs = (logs || []).filter(l => l.trigger_type === "manual").length;
  const examLogs = (logs || []).filter(l => l.trigger_type === "exam").length;

  const handleExportCSV = () => {
    if (filteredLogs.length === 0) return;
    
    const headers = ["Label", "Time", "Type", "Duration (s)"];
    const csvContent = [
      headers.join(","),
      ...filteredLogs.map(log => [
        `"${log.bell_label}"`,
        `"${format(parseISO(log.rang_at), "yyyy-MM-dd HH:mm:ss")}"`,
        `"${log.trigger_type}"`,
        log.duration
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `bell_logs_${format(new Date(), "yyyyMMdd")}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Logs exported to CSV");
  };

  const handleClearAllClick = () => {
    setIsConfirmOpen(true);
  };

  const handleConfirmClearAll = () => {
    clearAllMutation.mutate();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Bell Log</h1>
          <p className="text-sm text-neutral-500 mt-1">History of all bell ringing events.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={handleExportCSV} className="gap-2">
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
          <Button variant="destructive" onClick={handleClearAllClick} className="gap-2">
            <Trash2 className="w-4 h-4" />
            Clear All
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatusCard title="Today" value={todayLogs} icon={Activity} colorClass="bg-blue-100 text-blue-600" />
        <StatusCard title="Scheduled" value={scheduledLogs} icon={Clock} colorClass="bg-green-100 text-green-600" />
        <StatusCard title="Manual" value={manualLogs} icon={PlayCircle} colorClass="bg-orange-100 text-orange-600" />
        <StatusCard title="Exam" value={examLogs} icon={GraduationCap} colorClass="bg-purple-100 text-purple-600" />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden flex flex-col h-[600px]">
        <div className="p-4 border-b border-neutral-100 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <Input
              placeholder="Search by label..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="w-full sm:w-48 flex items-center gap-2">
            <Filter className="w-4 h-4 text-neutral-400 shrink-0" />
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="manual">Manual</SelectItem>
                <SelectItem value="exam">Exam</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <Table>
            <TableHeader className="bg-neutral-50 sticky top-0 z-10">
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Label</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Duration</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-32 text-center text-neutral-500">
                    No logs found matching your criteria.
                  </TableCell>
                </TableRow>
              ) : (
                filteredLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono text-neutral-600">
                      {format(parseISO(log.rang_at), "MMM d, yyyy HH:mm:ss")}
                    </TableCell>
                    <TableCell className="font-medium text-neutral-900">{log.bell_label}</TableCell>
                    <TableCell>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium uppercase tracking-wider ${
                        log.trigger_type === 'scheduled' ? 'bg-green-100 text-green-700' :
                        log.trigger_type === 'manual' ? 'bg-orange-100 text-orange-700' :
                        'bg-purple-100 text-purple-700'
                      }`}>
                        {log.trigger_type}
                      </span>
                    </TableCell>
                    <TableCell className="text-right text-neutral-500">{log.duration}s</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title="Clear All Logs"
        description="Are you sure you want to delete ALL bell logs? This action cannot be undone."
        onConfirm={handleConfirmClearAll}
        confirmText="Clear All"
      />
    </div>
  );
}
