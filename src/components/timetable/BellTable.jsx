import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Edit2, Trash2 } from "lucide-react";

export default function BellTable({ bells, onEdit, onDelete, onToggle }) {
  return (
    <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden shadow-sm">
      <Table>
        <TableHeader className="bg-neutral-50">
          <TableRow>
            <TableHead className="w-[100px]">Time</TableHead>
            <TableHead>Label</TableHead>
            <TableHead>Days</TableHead>
            <TableHead>Duration</TableHead>
            <TableHead className="text-center">Active</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {bells.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="h-24 text-center text-neutral-500">
                No bells configured.
              </TableCell>
            </TableRow>
          ) : (
            bells.map((bell) => (
              <TableRow key={bell.id}>
                <TableCell className="font-mono font-medium">
                  {String(bell.hour).padStart(2, '0')}:{String(bell.minute).padStart(2, '0')}
                </TableCell>
                <TableCell className="font-medium text-neutral-900">{bell.label}</TableCell>
                <TableCell className="text-neutral-500">
                  <div className="flex gap-1 flex-wrap">
                    {bell.days.map(day => (
                      <span key={day} className="px-2 py-0.5 bg-neutral-100 rounded text-xs font-medium">
                        {day}
                      </span>
                    ))}
                  </div>
                </TableCell>
                <TableCell className="text-neutral-500">{bell.duration}s</TableCell>
                <TableCell className="text-center">
                  <Switch 
                    checked={bell.is_enabled} 
                    onCheckedChange={(checked) => onToggle(bell.id, checked)} 
                  />
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button variant="ghost" size="icon" onClick={() => onEdit(bell)}>
                      <Edit2 className="w-4 h-4 text-neutral-500" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => onDelete(bell.id)}>
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
