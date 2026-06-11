import { useState } from "react";
import {
  Clock,
  ThermometerSnowflake,
  Wind,
  Plus,
  Trash2,
  Zap,
  DollarSign,
} from "lucide-react";
import { useAppStore } from "@/store";
import type { FanSpeed } from "@/types";

const fanSpeeds: { value: FanSpeed; label: string; icon: string }[] = [
  { value: "low", label: "低", icon: "🌬️" },
  { value: "medium", label: "中", icon: "💨" },
  { value: "high", label: "高", icon: "🌪️" },
  { value: "auto", label: "自动", icon: "🤖" },
];

function hourToLabel(h: number) {
  return `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;
}

export default function AcSchedule() {
  const periods = useAppStore((s) => s.currentScheme.acPeriods);
  const acSpec = useAppStore((s) => s.currentScheme.acSpec);
  const price = useAppStore((s) => s.currentScheme.electricityPrice);
  const {
    addAcPeriod,
    updateAcPeriod,
    removeAcPeriod,
    setAcSpec,
    setElectricityPrice,
  } = useAppStore();
  const [openAdvanced, setOpenAdvanced] = useState(false);

  return (
    <div className="rounded-2xl bg-slate-800/40 border border-slate-700/50 p-5 backdrop-blur-sm shadow-lg">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 flex items-center justify-center">
            <ThermometerSnowflake className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100">空调方案配置</h3>
            <p className="text-xs text-slate-400">设定开关时段、温度与风速</p>
          </div>
        </div>
        <button
          onClick={() => addAcPeriod()}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/20 text-sky-300 hover:bg-sky-500/30 border border-sky-500/30 text-sm font-medium transition-all"
        >
          <Plus className="w-4 h-4" />
          新增时段
        </button>
      </div>

      <div className="space-y-3 mb-6 max-h-80 overflow-y-auto pr-1">
        {periods.length === 0 && (
          <div className="py-10 text-center text-slate-500 text-sm border-2 border-dashed border-slate-700 rounded-xl">
            暂无时段，点击右上角「新增时段」开始配置
          </div>
        )}
        {periods.map((p, idx) => (
          <div
            key={p.id}
            className="p-4 rounded-xl bg-gradient-to-br from-slate-700/40 to-slate-800/60 border border-slate-700/60"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                时段 {idx + 1}
              </span>
              <button
                onClick={() => removeAcPeriod(p.id)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                title="删除时段"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-4 h-4 text-slate-500 shrink-0" />
              <div className="flex items-center gap-1.5 flex-1">
                <select
                  value={p.startHour}
                  onChange={(e) =>
                    updateAcPeriod(p.id, { startHour: Number(e.target.value) })
                  }
                  className="flex-1 bg-slate-800/80 rounded-lg px-2.5 py-1.5 text-sm text-slate-200 border border-slate-700 focus:outline-none focus:border-sky-500"
                >
                  {Array.from({ length: 24 }).map((_, h) => (
                    <option key={h} value={h}>
                      {hourToLabel(h)}
                    </option>
                  ))}
                </select>
                <span className="text-slate-500">→</span>
                <select
                  value={p.endHour}
                  onChange={(e) =>
                    updateAcPeriod(p.id, { endHour: Number(e.target.value) })
                  }
                  className="flex-1 bg-slate-800/80 rounded-lg px-2.5 py-1.5 text-sm text-slate-200 border border-slate-700 focus:outline-none focus:border-sky-500"
                >
                  {Array.from({ length: 24 }).map((_, h) => (
                    <option key={h} value={h}>
                      {hourToLabel(h)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-3">
              <ThermometerSnowflake className="w-4 h-4 text-sky-400 shrink-0" />
              <div className="flex items-center gap-2 flex-1">
                <input
                  type="range"
                  min={18}
                  max={32}
                  step={0.5}
                  value={p.targetTemp}
                  onChange={(e) =>
                    updateAcPeriod(p.id, { targetTemp: Number(e.target.value) })
                  }
                  className="flex-1 h-2 bg-slate-700/60 rounded-full appearance-none cursor-pointer accent-sky-500"
                />
                <span className="text-sm font-semibold tabular-nums text-sky-300 w-14 text-right">
                  {p.targetTemp}℃
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Wind className="w-4 h-4 text-cyan-400 shrink-0" />
              <div className="grid grid-cols-4 gap-1.5 flex-1">
                {fanSpeeds.map((f) => (
                  <button
                    key={f.value}
                    onClick={() => updateAcPeriod(p.id, { fanSpeed: f.value })}
                    className={`py-1.5 rounded-lg text-xs font-medium transition-all ${
                      p.fanSpeed === f.value
                        ? "bg-cyan-500/30 text-cyan-200 border border-cyan-500/40 shadow-sm"
                        : "bg-slate-700/40 text-slate-400 hover:bg-slate-700/60 border border-transparent"
                    }`}
                    title={f.label}
                  >
                    <span className="mr-1">{f.icon}</span>
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-slate-700/60 pt-4">
        <button
          onClick={() => setOpenAdvanced((v) => !v)}
          className="w-full flex items-center justify-between text-sm text-slate-400 hover:text-slate-200 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            空调规格与电价 {openAdvanced ? "▲" : "▼"}
          </span>
        </button>
        {openAdvanced && (
          <div className="mt-4 space-y-4 animate-in fade-in">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  制冷量 (W)
                </label>
                <input
                  type="number"
                  value={acSpec.coolingPower}
                  onChange={(e) =>
                    setAcSpec({ coolingPower: Number(e.target.value) })
                  }
                  className="w-full bg-slate-800/80 rounded-lg px-3 py-2 text-sm text-slate-200 border border-slate-700 focus:outline-none focus:border-sky-500"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  额定功率 (W)
                </label>
                <input
                  type="number"
                  value={acSpec.ratedPower}
                  onChange={(e) =>
                    setAcSpec({ ratedPower: Number(e.target.value) })
                  }
                  className="w-full bg-slate-800/80 rounded-lg px-3 py-2 text-sm text-slate-200 border border-slate-700 focus:outline-none focus:border-sky-500"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  COP能效比
                </label>
                <input
                  type="number"
                  step={0.1}
                  value={acSpec.cop}
                  onChange={(e) => setAcSpec({ cop: Number(e.target.value) })}
                  className="w-full bg-slate-800/80 rounded-lg px-3 py-2 text-sm text-slate-200 border border-slate-700 focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>
            <div>
              <label className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                居民电价 (元/kWh)
              </label>
              <input
                type="number"
                step={0.05}
                value={price}
                onChange={(e) => setElectricityPrice(Number(e.target.value))}
                className="w-full bg-slate-800/80 rounded-lg px-3 py-2 text-sm text-slate-200 border border-slate-700 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
