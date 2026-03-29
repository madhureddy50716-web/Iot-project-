import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/lib/base44";
import { format, parseISO } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, Umbrella } from "lucide-react";
import { toast } from "sonner";

export default function Holidays() {
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [holidayLabel, setHolidayLabel] = useState("");

  const { data: holidays, isLoading } = useQuery({
    queryKey: ["holidays"],
    queryFn: base44.holidays.getAll,
  });

  const createMutation = useMutation({
    mutationFn: base44.holidays.create,
    onSuccess: () => {
      queryClient.invalidateQueries(["holidays"]);
      toast.success("Holiday added successfully");
      setIsDialogOpen(false);
      setHolidayLabel("");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: base44.holidays.delete,
    onSuccess: () => {
      queryClient.invalidateQueries(["holidays"]);
      toast.success("Holiday removed");
    },
  });

  if (isLoading) return <div className="p-8 text-center text-neutral-500">Loading...</div>;

  const holidayDates = holidays?.map(h => parseISO(h.date)) || [];

  const handleDayClick = (day) => {
    setSelectedDate(day);
    const existingHoliday = holidays?.find(h => h.date === format(day, "yyyy-MM-dd"));
    if (!existingHoliday) {
      setIsDialogOpen(true);
    }
  };

  const handleAddHoliday = (e) => {
    e.preventDefault();
    if (!holidayLabel.trim()) return;
    
    createMutation.mutate({
      date: format(selectedDate, "yyyy-MM-dd"),
      label: holidayLabel,
      is_recurring: false
    });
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

  const sortedHolidays = [...(holidays || [])].sort((a, b) => new Date(a.date) - new Date(b.date));

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Holidays</h1>
        <p className="text-sm text-neutral-500 mt-1">Manage days when the normal bell schedule is suspended.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-200">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={handleDayClick}
              modifiers={{ holiday: holidayDates }}
              modifiersStyles={{
                holiday: { fontWeight: 'bold', backgroundColor: '#ffedd5', color: '#ea580c' }
              }}
              className="rounded-md border-none w-full flex justify-center"
            />
            <p className="text-xs text-neutral-500 text-center mt-4">
              Click on a date to add a holiday.
            </p>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden">
            <div className="p-6 border-b border-neutral-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">
                <Umbrella className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-semibold text-neutral-800">Configured Holidays</h2>
            </div>
            
            <div className="divide-y divide-neutral-100 max-h-[500px] overflow-y-auto">
              {sortedHolidays.length === 0 ? (
                <div className="p-8 text-center text-neutral-500">
                  No holidays configured yet.
                </div>
              ) : (
                sortedHolidays.map((holiday) => (
                  <div key={holiday.id} className="p-4 flex items-center justify-between hover:bg-neutral-50 transition-colors">
                    <div>
                      <h4 className="font-semibold text-neutral-900">{holiday.label}</h4>
                      <p className="text-sm text-neutral-500">{format(parseISO(holiday.date), "EEEE, MMMM d, yyyy")}</p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteClick(holiday.id)}>
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add Holiday</DialogTitle>
            <DialogDescription>
              Mark {format(selectedDate, "MMMM d, yyyy")} as a holiday.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddHoliday} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="holiday-label">Holiday Name</Label>
              <Input
                id="holiday-label"
                value={holidayLabel}
                onChange={(e) => setHolidayLabel(e.target.value)}
                placeholder="e.g., Republic Day"
                required
                autoFocus
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-orange-600 hover:bg-orange-700 text-white">
                Save Holiday
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title="Remove Holiday"
        description="Are you sure you want to remove this holiday?"
        onConfirm={handleConfirmDelete}
        confirmText="Remove"
      />
    </div>
  );
}
