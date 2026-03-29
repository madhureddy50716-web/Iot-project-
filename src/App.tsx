import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import LayoutWrapper from "./layout";
import Dashboard from "./pages/Dashboard";
import Timetable from "./pages/Timetable";
import ExamSchedule from "./pages/ExamSchedule";
import Holidays from "./pages/Holidays";
import BellLog from "./pages/BellLog";
import Settings from "./pages/Settings";
import SetupGuide from "./pages/SetupGuide";
import { Toaster } from "@/components/ui/sonner";

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <LayoutWrapper>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/timetable" element={<Timetable />} />
            <Route path="/exam-schedule" element={<ExamSchedule />} />
            <Route path="/holidays" element={<Holidays />} />
            <Route path="/bell-log" element={<BellLog />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/setup-guide" element={<SetupGuide />} />
          </Routes>
        </LayoutWrapper>
      </BrowserRouter>
      <Toaster />
    </QueryClientProvider>
  );
}
