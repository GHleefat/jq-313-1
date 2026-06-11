import { useMemo } from "react";
import {
  ComposedChart,
  Line,
  Area,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Legend,
} from "recharts";
import { Activity } from "lucide-react";
import { useAppStore } from "@/store";
import { downsamplePoints } from "@/utils/simulation";
import type { SimPoint } from "@/types";

interface ChartProps {
  result: {
    points: SimPoint[];
    schemeName: string;
  };
  compareResults?: {
    points: SimPoint[];
    schemeName: string;
  }[];
}

const COMPARE_COLORS = ["#8b5cf6", "#f43f5e", "#f59e0b", "#06b6d4"];

function buildChartData(points: SimPoint[]) {
  const sampled = downsamplePoints(points, 288);
  return sampled.map((p) => ({
    ...p,
    acOn: p.acRunning ? 1 : 0,
    acBar: p.acRunning ? 1 : null,
  }));
}

export default function TempChart({ result, compareResults = [] }: ChartProps) {
  const data = useMemo(() => buildChartData(result.points), [result]);
  const compareData = useMemo(
    () =>
      compareResults.map((r) => ({
        name: r.schemeName,
        data: buildChartData(r.points),
      })),
    [compareResults],
  );

  const xTicks = Array.from({ length: 9 }).map((_, i) => i * 180);

  return (
    <div className="rounded-2xl bg-slate-800/40 border border-slate-700/50 p-5 backdrop-blur-sm shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-sky-500/15 flex items-center justify-center">
            <Activity className="w-5 h-5 text-sky-400" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100">温度变化模拟曲线</h3>
            <p className="text-xs text-slate-400">
              当前：{result.schemeName}
              {compareResults.length > 0 &&
                ` · 对比 ${compareResults.length} 个方案`}
            </p>
          </div>
        </div>
      </div>

      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 10, right: 16, left: -10, bottom: 0 }}
          >
            <defs>
              <linearGradient id="indoorGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="outdoorGrad2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#334155"
              vertical={false}
            />
            <XAxis
              dataKey="minute"
              tick={{ fill: "#94a3b8", fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: "#334155" }}
              ticks={xTicks}
              tickFormatter={(v) =>
                `${String(Math.floor(v / 60)).padStart(2, "0")}:00`
              }
            />
            <YAxis
              yAxisId="temp"
              tick={{ fill: "#94a3b8", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              domain={[18, 40]}
              tickFormatter={(v) => `${v}°`}
              width={40}
            />
            <YAxis
              yAxisId="ac"
              orientation="right"
              tick={{ fill: "#64748b", fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              domain={[0, 1.5]}
              ticks={[0, 1]}
              tickFormatter={(v) => (v === 1 ? "开" : "关")}
              width={28}
            />
            <ReferenceLine
              yAxisId="temp"
              y={26}
              stroke="#10b981"
              strokeDasharray="4 4"
              strokeOpacity={0.5}
              label={{
                value: "舒适26°",
                position: "right",
                fill: "#10b981",
                fontSize: 10,
              }}
            />
            <ReferenceLine
              yAxisId="temp"
              y={24}
              stroke="#06b6d4"
              strokeDasharray="4 4"
              strokeOpacity={0.5}
              label={{
                value: "凉爽24°",
                position: "right",
                fill: "#06b6d4",
                fontSize: 10,
              }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1e293b",
                border: "1px solid #334155",
                borderRadius: 12,
                fontSize: 12,
                color: "#e2e8f0",
                boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
              }}
              formatter={(value: any, name: string) => {
                if (name === "indoorTemp") return [`${value}℃`, "室内温度"];
                if (name === "outdoorTemp") return [`${value}℃`, "室外温度"];
                if (name === "acOn")
                  return [value ? "运行中" : "关闭", "空调状态"];
                return [value, name];
              }}
              labelFormatter={(l) => {
                const h = Math.floor(Number(l) / 60);
                const m = Number(l) % 60;
                return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
              }}
              cursor={{
                stroke: "#475569",
                strokeOpacity: 0.4,
                strokeDasharray: "4 4",
              }}
            />
            <Legend
              verticalAlign="top"
              height={32}
              iconType="circle"
              wrapperStyle={{ fontSize: 12, color: "#cbd5e1" }}
              formatter={(value) => {
                const map: Record<string, string> = {
                  indoorTemp: "室内温度",
                  outdoorTemp: "室外温度",
                  acBar: "空调运行",
                };
                return map[value] || value;
              }}
            />
            <Bar
              yAxisId="ac"
              dataKey="acBar"
              fill="#10b981"
              opacity={0.25}
              barSize={1}
              isAnimationActive={false}
            />
            <Area
              yAxisId="temp"
              type="monotone"
              dataKey="outdoorTemp"
              stroke="#f59e0b"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              fill="url(#outdoorGrad2)"
              dot={false}
              isAnimationActive={false}
            />
            {compareData.map((cd, idx) => (
              <Line
                key={idx}
                yAxisId="temp"
                type="monotone"
                dataKey="indoorTemp"
                data={cd.data}
                stroke={COMPARE_COLORS[idx % COMPARE_COLORS.length]}
                strokeWidth={1.8}
                strokeOpacity={0.85}
                dot={false}
                name={cd.name}
                isAnimationActive={false}
              />
            ))}
            <Area
              yAxisId="temp"
              type="monotone"
              dataKey="indoorTemp"
              stroke="#3b82f6"
              strokeWidth={2.5}
              fill="url(#indoorGrad)"
              dot={false}
              activeDot={{ r: 5, stroke: "#93c5fd", strokeWidth: 2 }}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
