import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/lib/base44";
import BellTable from "@/components/timetable/BellTable";
import BellFormDialog from "@/components/timetable/BellFormDialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Plus, Download } from "lucide-react";
import { toast } from "sonner";

export default function ExamSchedule() {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [editingBell, setEditingBell] = useState(null);

  const { data: bells, isLoading } = useQuery({
    queryKey: ["bells"],
    queryFn: base44.bells.getAll,
  });

  const createMutation = useMutation({
    mutationFn: base44.bells.create,
    onSuccess: () => {
      queryClient.invalidateQueries(["bells"]);
      toast.success("Exam bell created successfully");
      setIsDialogOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }) => base44.bells.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["bells"]);
      toast.success("Exam bell updated successfully");
      setIsDialogOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: base44.bells.delete,
    onSuccess: () => {
      queryClient.invalidateQueries(["bells"]);
      toast.success("Exam bell deleted successfully");
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, is_enabled }) => base44.bells.update(id, { is_enabled }),
    onSuccess: () => {
      queryClient.invalidateQueries(["bells"]);
    },
  });

  if (isLoading) return <div className="p-8 text-center text-neutral-500">Loading...</div>;

  const examBells = bells?.filter(b => b.schedule_type === "exam").sort((a, b) => {
    if (a.hour !== b.hour) return a.hour - b.hour;
    return a.minute - b.minute;
  }) || [];

  const handleEdit = (bell) => {
    setEditingBell(bell);
    setIsDialogOpen(true);
  };

  const handleDeleteClick = (id) => {
    setDeletingId(id);
    setIsConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (deletingId) {
      deleteMutation.mutate(deletingId);
      setDeletingId(null);
    }
  };

  const handleToggle = (id, checked) => {
    toggleMutation.mutate({ id, is_enabled: checked });
  };

  const handleSubmit = (data) => {
    if (editingBell) {
      updateMutation.mutate({ id: editingBell.id, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(examBells, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "exam_schedule.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    toast.success("Exam schedule exported successfully");
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Exam Schedule</h1>
          <p className="text-sm text-neutral-500 mt-1">Manage the bell schedule for examination periods.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={handleExport} className="gap-2">
            <Download className="w-4 h-4" />
            Export JSON
          </Button>
          <Button onClick={() => { setEditingBell(null); setIsDialogOpen(true); }} className="gap-2 bg-purple-600 hover:bg-purple-700 text-white">
            <Plus className="w-4 h-4" />
            Add Exam Bell
          </Button>
        </div>
      </div>

      <BellTable 
        bells={examBells} 
        onEdit={handleEdit} 
        onDelete={handleDeleteClick} 
        onToggle={handleToggle} 
      />

      <BellFormDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen} 
        onSubmit={handleSubmit} 
        initialData={editingBell} 
        scheduleType="exam"
      />

      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title="Delete Exam Bell"
        description="Are you sure you want to delete this exam bell? This action cannot be undone."
        onConfirm={handleConfirmDelete}
        confirmText="Delete"
      />
    </div>
  );
}
