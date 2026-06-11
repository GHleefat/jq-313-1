import {
  GitCompare,
  Save,
  FolderOpen,
  Trash2,
  Sparkles,
  Trophy,
  Crown,
  Award,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from "recharts";
import { useAppStore } from "@/store";
import type { SimStats } from "@/types";

interface SavedResult {
  schemeId: string;
  schemeName: string;
  stats: SimStats;
}

const COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#ef4444",
  "#06b6d4",
];

function getRankIcon(idx: number) {
  if (idx === 0) return <Crown className="w-4 h-4 text-amber-400" />;
  if (idx === 1) return <Trophy className="w-4 h-4 text-slate-400" />;
  if (idx === 2) return <Award className="w-4 h-4 text-orange-400" />;
  return (
    <span className="text-xs text-slate-500 w-4 h-4 flex items-center justify-center">
      #{idx + 1}
    </span>
  );
}

export default function ComparePanel() {
  const {
    schemes,
    savedResults,
    currentResult,
    saveScheme,
    loadScheme,
    deleteScheme,
    setSchemeName,
    currentScheme,
  } = useAppStore();

  const allResults: SavedResult[] = [
    ...(currentResult ? [{ ...currentResult }] : []),
    ...savedResults.filter((r) => r.schemeId !== currentResult?.schemeId),
  ];

  const chartData = allResults.map((r) => ({
    name:
      r.schemeName.length > 8 ? r.schemeName.slice(0, 7) + "…" : r.schemeName,
    fullName: r.schemeName,
    电费: r.stats.totalCost,
    舒适度: r.stats.comfortScore / 2,
    综合: Math.round(
      (r.stats.comfortScore / 2) * 0.6 +
        (50 - Math.min(50, r.stats.totalCost * 2)) * 0.4,
    ),
  }));

  const rankedByEfficiency = [...allResults].sort((a, b) => {
    const effA = a.stats.comfortScore / Math.max(0.1, a.stats.totalCost);
    const effB = b.stats.comfortScore / Math.max(0.1, b.stats.totalCost);
    return effB - effA;
  });

  const isCurrentInSaved = schemes.some((s) => s.id === currentScheme.id);

  return (
    <div className="rounded-2xl bg-slate-800/40 border border-slate-700/50 p-5 backdrop-blur-sm shadow-lg">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-violet-500/15 flex items-center justify-center">
            <GitCompare className="w-5 h-5 text-violet-400" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100">方案保存与对比</h3>
            <p className="text-xs text-slate-400">
              已保存 {schemes.length} 个方案 · 共对比 {allResults.length} 组数据
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 bg-slate-900/60 rounded-xl px-3 py-1.5 border border-slate-700">
            <input
              type="text"
              value={currentScheme.name}
              onChange={(e) => setSchemeName(e.target.value)}
              className="bg-transparent text-sm text-slate-200 outline-none w-28"
              placeholder="方案名"
            />
          </div>
          <button
            onClick={() => saveScheme()}
            disabled={isCurrentInSaved}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
              isCurrentInSaved
                ? "bg-slate-700/50 text-slate-500 cursor-not-allowed"
                : "bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/30"
            }`}
          >
            <Save className="w-4 h-4" />
            保存方案
          </button>
        </div>
      </div>

      {schemes.length > 0 && (
        <div className="mb-5">
          <div className="text-xs text-slate-400 mb-2 uppercase tracking-wider font-semibold">
            已保存方案
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {schemes.map((sch) => {
              const r = savedResults.find((x) => x.schemeId === sch.id);
              return (
                <div
                  key={sch.id}
                  className="group p-3 rounded-xl bg-slate-700/30 hover:bg-slate-700/50 border border-slate-700/50 transition-all"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-200 truncate">
                      {sch.name}
                    </span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => loadScheme(sch.id)}
                        className="p-1.5 rounded-lg text-sky-400 hover:bg-sky-500/15"
                        title="载入"
                      >
                        <FolderOpen className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteScheme(sch.id)}
                        className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/15"
                        title="删除"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  {r && (
                    <div className="flex items-center gap-3 text-[11px] text-slate-400">
                      <span>💰 ¥{r.stats.totalCost}</span>
                      <span>😀 {r.stats.comfortScore}分</span>
                      <span>⚡ {r.stats.totalEnergyKwh}kWh</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {allResults.length >= 2 && (
        <>
          <div className="h-64 mb-5">
            <div className="text-xs text-slate-400 mb-2 uppercase tracking-wider font-semibold flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" />
              多维度对比图
            </div>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#334155"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  tickLine={false}
                  axisLine={{ stroke: "#334155" }}
                />
                <YAxis
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #334155",
                    borderRadius: 12,
                    fontSize: 12,
                    color: "#e2e8f0",
                  }}
                  formatter={(v: any, n: string) => {
                    if (n === "电费") return [`¥${v.toFixed(2)}`, "24h电费"];
                    if (n === "舒适度") return [`${v * 2}分`, "舒适度"];
                    if (n === "综合") return [`${v}分`, "性价比综合"];
                    return [v, n];
                  }}
                />
                <Legend
                  verticalAlign="top"
                  height={32}
                  iconType="rect"
                  wrapperStyle={{ fontSize: 12, color: "#cbd5e1" }}
                />
                <Bar dataKey="电费" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                <Bar dataKey="舒适度" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="综合" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="p-4 rounded-xl bg-gradient-to-br from-amber-500/10 via-emerald-500/5 to-sky-500/10 border border-amber-500/20">
            <div className="flex items-center gap-2 mb-3">
              <Trophy className="w-5 h-5 text-amber-400" />
              <span className="text-sm font-semibold text-amber-300">
                性价比推荐榜
              </span>
              <span className="text-[10px] text-slate-400">
                （舒适度 ÷ 电费 越高越好）
              </span>
            </div>
            <div className="space-y-2">
              {rankedByEfficiency.slice(0, 5).map((r, idx) => (
                <div
                  key={r.schemeId}
                  className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-800/60 border border-slate-700/40"
                >
                  <div className="w-6 flex justify-center">
                    {getRankIcon(idx)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-200 truncate">
                      {r.schemeName}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                      <span>舒适度 {r.stats.comfortScore}分</span>
                      <span>·</span>
                      <span>电费 ¥{r.stats.totalCost}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-emerald-400 tabular-nums">
                      {(
                        r.stats.comfortScore / Math.max(0.1, r.stats.totalCost)
                      ).toFixed(1)}
                    </div>
                    <div className="text-[10px] text-slate-500">性价比值</div>
                  </div>
                  <div className="w-24 h-2 bg-slate-700/60 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-sky-500 rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, (r.stats.comfortScore / Math.max(0.1, r.stats.totalCost)) * 2)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {allResults.length < 2 && schemes.length === 0 && (
        <div className="py-12 text-center border-2 border-dashed border-slate-700 rounded-xl">
          <GitCompare className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <div className="text-sm text-slate-400 mb-1">暂无对比数据</div>
          <div className="text-xs text-slate-500">
            运行模拟后保存多个方案，即可在此并排对比
          </div>
        </div>
      )}
    </div>
  );
}
