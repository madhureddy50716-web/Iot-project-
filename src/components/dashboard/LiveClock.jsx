import { useState, useEffect } from "react";
import { format } from "date-fns";

export default function LiveClock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-200 flex flex-col items-center justify-center gap-6 h-full">
      <div className="text-center">
        <div className="text-6xl font-mono font-bold text-neutral-900 tracking-tight">
          {format(time, "HH:mm:ss")}
        </div>
        <div className="text-lg text-neutral-500 font-medium mt-2 uppercase tracking-wider">
          {format(time, "EEEE, MMMM d, yyyy")}
        </div>
      </div>
    </div>
  );
}
