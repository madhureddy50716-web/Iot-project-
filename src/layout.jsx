import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  Bell,
  Calendar,
  CalendarDays,
  Clock,
  FileText,
  Settings as SettingsIcon,
  BookOpen,
  Menu,
  X,
  Home,
  Power,
  Umbrella,
  GraduationCap,
  Play
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/lib/base44";

const navLinks = [
  { name: "Dashboard", path: "/", icon: Clock },
  { name: "Timetable", path: "/timetable", icon: CalendarDays },
  { name: "Exam Schedule", path: "/exam-schedule", icon: GraduationCap },
  { name: "Holidays", path: "/holidays", icon: Umbrella },
  { name: "Bell Log", path: "/bell-log", icon: FileText },
  { name: "Settings", path: "/settings", icon: SettingsIcon },
  { name: "Setup Guide", path: "/setup-guide", icon: BookOpen },
];

export default function LayoutWrapper({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: configs } = useQuery({
    queryKey: ["configs"],
    queryFn: base44.configs.getAll,
  });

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

  const toggleConfig = (key, currentValue) => {
    updateConfigMutation.mutate({ key, value: currentValue === "true" ? "false" : "true" });
  };

  const isDashboard = location.pathname === "/";

  return (
    <div className="flex h-screen bg-neutral-100 text-neutral-900 overflow-hidden font-sans">
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-neutral-200 flex flex-col transition-transform duration-300 ease-in-out lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-neutral-200">
          <div className="flex items-center gap-2 text-primary font-semibold text-lg">
            <Bell className="w-6 h-6 text-blue-600" />
            <span>Bell Manager</span>
          </div>
          <button className="lg:hidden" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5 text-neutral-500" />
          </button>
        </div>

        <div className="p-4 border-b border-neutral-200 flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
          <span className="text-sm font-medium text-neutral-600">System Online</span>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path;
            const Icon = link.icon;
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
                )}
              >
                <Icon className={cn("w-5 h-5", isActive ? "text-blue-700" : "text-neutral-400")} />
                {link.name}
              </Link>
            );
          })}
        </nav>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between h-16 px-4 bg-white border-b border-neutral-200 z-30">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="p-2 -ml-2 text-neutral-600">
              <Menu className="w-6 h-6" />
            </button>
            <span className="font-semibold text-neutral-800">
              {navLinks.find((l) => l.path === location.pathname)?.name || "Bell Manager"}
            </span>
          </div>
          {!isDashboard && (
            <button onClick={() => navigate("/")} className="p-2 -mr-2 text-neutral-600">
              <Home className="w-5 h-5" />
            </button>
          )}
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>

      {/* Global Mobile FAB */}
      {!isDashboard && (
        <div className="fixed bottom-6 right-6 z-50 lg:hidden">
          <div className="group relative">
            <button className="w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-blue-700 transition-colors">
              <SettingsIcon className="w-6 h-6" />
            </button>
            <div className="absolute bottom-full right-0 mb-4 flex flex-col gap-3 items-end opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 translate-y-2 group-hover:translate-y-0">
              <button
                onClick={() => ringBellMutation.mutate()}
                className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-md text-sm font-medium text-neutral-700 hover:bg-neutral-50"
              >
                <span>Ring Now</span>
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                  <Play className="w-4 h-4 fill-current" />
                </div>
              </button>
              <button
                onClick={() => toggleConfig("system_active", systemActive ? "true" : "false")}
                className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-md text-sm font-medium text-neutral-700 hover:bg-neutral-50"
              >
                <span>{systemActive ? "Deactivate" : "Activate"}</span>
                <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-white", systemActive ? "bg-green-500" : "bg-red-500")}>
                  <Power className="w-4 h-4" />
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
