import { useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { CloudSun, Flame, Snowflake, Edit3 } from "lucide-react";
import { useAppStore } from "@/store";
import {
  generateTypicalSummerDay,
  generateHotSummerDay,
  generateMildSummerDay,
} from "@/utils/simulation";

const presets = [
  {
    name: "典型夏日",
    icon: CloudSun,
    color: "text-sky-400",
    fn: generateTypicalSummerDay,
  },
  {
    name: "酷暑天气",
    icon: Flame,
    color: "text-orange-400",
    fn: generateHotSummerDay,
  },
  {
    name: "凉爽夏日",
    icon: Snowflake,
    color: "text-cyan-400",
    fn: generateMildSummerDay,
  },
];

export default function OutdoorTemp() {
  const outdoor = useAppStore((s) => s.currentScheme.outdoor);
  const setCurve = useAppStore((s) => s.setOutdoorCurve);
  const [editingHour, setEditingHour] = useState<number | null>(null);

  const chartData = useMemo(() => {
    return outdoor.map((temp, hour) => ({
      hour,
      temp,
      hourLabel: `${String(hour).padStart(2, "0")}:00`,
    }));
  }, [outdoor]);

  const handleDotClick = (hour: number) => {
    setEditingHour(hour);
  };

  const applyPreset = (idx: number) => {
    setCurve(presets[idx].fn());
  };

  return (
    <div className="rounded-2xl bg-slate-800/40 border border-slate-700/50 p-5 backdrop-blur-sm shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 flex items-center justify-center">
            <CloudSun className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100">外界温度曲线</h3>
            <p className="text-xs text-slate-400">24小时室外温度变化</p>
          </div>
        </div>
        {editingHour !== null && (
          <div className="flex items-center gap-2 bg-slate-900/60 rounded-xl px-3 py-1.5 border border-slate-700">
            <Edit3 className="w-4 h-4 text-amber-400" />
            <span className="text-xs text-slate-400">
              {String(editingHour).padStart(2, "0")}:00
            </span>
            <input
              type="number"
              value={outdoor[editingHour]}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (val >= 0 && val <= 50) {
                  const next = [...outdoor];
                  next[editingHour] = val;
                  setCurve(next);
                }
              }}
              className="w-16 bg-slate-800 rounded-lg px-2 py-1 text-sm text-slate-200 border border-slate-600 focus:outline-none focus:border-amber-400"
              step={0.5}
              min={0}
              max={50}
            />
            <button
              onClick={() => setEditingHour(null)}
              className="text-xs text-slate-400 hover:text-white"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      <div className="h-44 mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 8, right: 8, left: -10, bottom: 0 }}
          >
            <defs>
              <linearGradient id="outdoorGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="hour"
              tick={{ fill: "#94a3b8", fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: "#334155", strokeDasharray: "4 4" }}
              ticks={[0, 6, 12, 18, 23]}
              tickFormatter={(v) => `${String(v).padStart(2, "0")}:00`}
            />
            <YAxis
              tick={{ fill: "#94a3b8", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              domain={["dataMin - 2", "dataMax + 2"]}
              tickFormatter={(v) => `${v}°`}
              width={40}
            />
            <ReferenceLine
              y={30}
              stroke="#64748b"
              strokeDasharray="3 3"
              strokeOpacity={0.4}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1e293b",
                border: "1px solid #334155",
                borderRadius: 12,
                fontSize: 12,
                color: "#e2e8f0",
              }}
              formatter={(value: number) => [`${value}℃`, "室外温度"]}
              labelFormatter={(l) => `${String(l).padStart(2, "0")}:00`}
              cursor={{
                stroke: "#f59e0b",
                strokeOpacity: 0.3,
                strokeDasharray: "4 4",
              }}
            />
            <Line
              type="monotone"
              dataKey="temp"
              stroke="#f59e0b"
              strokeWidth={2.5}
              dot={(props: any) => {
                const { cx, cy, payload } = props;
                const isEditing = editingHour === payload.hour;
                return (
                  <circle
                    key={payload.hour}
                    cx={cx}
                    cy={cy}
                    r={isEditing ? 6 : 3.5}
                    fill="#f59e0b"
                    stroke={isEditing ? "#fde68a" : "#0f172a"}
                    strokeWidth={2}
                    className="cursor-pointer transition-all"
                    onClick={() => handleDotClick(payload.hour)}
                  />
                );
              }}
              activeDot={{ r: 6, stroke: "#fde68a", strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {presets.map((p, idx) => (
          <button
            key={p.name}
            onClick={() => applyPreset(idx)}
            className="flex flex-col items-center gap-1.5 py-3 rounded-xl bg-slate-700/30 hover:bg-slate-700/60 border border-slate-700/40 transition-all group"
          >
            <p.icon
              className={`w-4 h-4 ${p.color} group-hover:scale-110 transition-transform`}
            />
            <span className="text-xs text-slate-300 font-medium">{p.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
