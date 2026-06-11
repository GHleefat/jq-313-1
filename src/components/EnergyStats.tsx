import {
  Zap,
  DollarSign,
  Clock,
  Smile,
  Thermometer,
  TrendingUp,
} from "lucide-react";
import type { SimStats } from "@/types";

interface Props {
  stats: SimStats;
}

function StatCard({
  icon: Icon,
  label,
  value,
  suffix,
  color,
  subValue,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  suffix?: string;
  color: string;
  subValue?: string;
}) {
  return (
    <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-slate-800/80 to-slate-900/60 border border-slate-700/60 p-4 transition-all hover:border-slate-600 hover:shadow-lg">
      <div
        className={`absolute -right-4 -top-4 w-20 h-20 rounded-full blur-2xl opacity-20 ${color}`}
      />
      <div className="relative">
        <div className="flex items-center justify-between mb-2">
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center ${color} bg-opacity-20`}
          >
            <Icon className="w-4 h-4" style={{ color: "inherit" }} />
          </div>
          {subValue && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-700/60 text-slate-400">
              {subValue}
            </span>
          )}
        </div>
        <div className="text-xs text-slate-400 mb-1">{label}</div>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold tabular-nums text-slate-100">
            {value}
          </span>
          {suffix && <span className="text-sm text-slate-400">{suffix}</span>}
        </div>
      </div>
    </div>
  );
}

function getComfortBadge(score: number) {
  if (score >= 85)
    return { text: "非常舒适", color: "text-emerald-400 bg-emerald-500/15" };
  if (score >= 70)
    return { text: "较舒适", color: "text-sky-400 bg-sky-500/15" };
  if (score >= 50)
    return { text: "一般", color: "text-amber-400 bg-amber-500/15" };
  return { text: "不舒适", color: "text-rose-400 bg-rose-500/15" };
}

export default function EnergyStats({ stats }: Props) {
  const badge = getComfortBadge(stats.comfortScore);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-slate-800/40 border border-slate-700/50 p-5 backdrop-blur-sm shadow-lg">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 flex items-center justify-center">
            <Zap className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100">能耗与舒适度统计</h3>
            <p className="text-xs text-slate-400">模拟运行 24 小时的完整数据</p>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          <StatCard
            icon={Zap}
            label="累计耗电量"
            value={stats.totalEnergyKwh.toFixed(2)}
            suffix="kWh"
            color="bg-amber-400 text-amber-400"
          />
          <StatCard
            icon={DollarSign}
            label="预计电费"
            value={`¥${stats.totalCost.toFixed(2)}`}
            color="bg-emerald-400 text-emerald-400"
            subValue={`约¥${Math.round(stats.totalCost * 30)}/月`}
          />
          <StatCard
            icon={Clock}
            label="累计运行"
            value={stats.runHours.toFixed(1)}
            suffix="小时"
            color="bg-sky-400 text-sky-400"
            subValue={`占比 ${Math.round((stats.runHours / 24) * 100)}%`}
          />
          <StatCard
            icon={Smile}
            label="舒适度评分"
            value={stats.comfortScore}
            suffix="/ 100"
            color="bg-violet-400 text-violet-400"
            subValue={badge.text}
          />
          <StatCard
            icon={Thermometer}
            label="平均室内温度"
            value={stats.avgIndoorTemp}
            suffix="℃"
            color="bg-cyan-400 text-cyan-400"
            subValue={`${stats.minIndoorTemp}° ~ ${stats.maxIndoorTemp}°`}
          />
          <StatCard
            icon={TrendingUp}
            label="温度波动"
            value={stats.tempVariance.toFixed(2)}
            suffix="℃²"
            color="bg-rose-400 text-rose-400"
            subValue={
              stats.tempVariance < 0.5
                ? "很稳定"
                : stats.tempVariance < 1.5
                  ? "较稳定"
                  : "波动较大"
            }
          />
        </div>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-emerald-500/10 to-sky-500/10 border border-emerald-500/20 p-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center shrink-0">
            <Smile className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <div className="text-sm font-semibold text-emerald-300 mb-1">
              综合舒适度评价
            </div>
            <div
              className={`inline-block px-2.5 py-0.5 rounded-lg text-xs font-medium mb-2 ${badge.color}`}
            >
              {badge.text}
            </div>
            <div className="text-xs text-slate-400 leading-relaxed">
              平均温度 {stats.avgIndoorTemp}℃，温度范围 {stats.minIndoorTemp}℃ ~{" "}
              {stats.maxIndoorTemp}℃， 波动系数 {stats.tempVariance.toFixed(2)}
              。
              {stats.comfortScore >= 85
                ? "室内温度始终保持在舒适区间，非常理想！"
                : stats.comfortScore >= 70
                  ? "整体舒适，偶尔超出理想区间，可微调目标温度或运行时段。"
                  : stats.comfortScore >= 50
                    ? "温度偏差较大，建议延长空调运行时间或降低目标温度。"
                    : "温度严重偏离舒适范围，需重新配置空调方案。"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
