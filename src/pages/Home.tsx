import { useEffect } from "react";
import { Snowflake, Play, RefreshCcw, Zap, Info } from "lucide-react";
import RoomParams from "@/components/RoomParams";
import OutdoorTemp from "@/components/OutdoorTemp";
import AcSchedule from "@/components/AcSchedule";
import TempChart from "@/components/TempChart";
import EnergyStats from "@/components/EnergyStats";
import ComparePanel from "@/components/ComparePanel";
import { useAppStore } from "@/store";

export default function Home() {
  const { currentResult, simulate, savedResults, schemes } = useAppStore();

  useEffect(() => {
    simulate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const quickTips = [
    { icon: "🌡️", text: "目标温度每提高1℃，约省6%~8%电费" },
    { icon: "⏰", text: "睡眠模式（28℃）比 26℃ 省约 30%" },
    { icon: "🪟", text: "关闭门窗拉窗帘，隔热提升50%" },
    { icon: "💨", text: "自动风速比高风速省20%以上" },
  ];

  return (
    <div className="relative z-10 min-h-screen pb-20">
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-slate-900/60 border-b border-slate-800/80">
        <div className="max-w-[1600px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-sky-500 via-cyan-400 to-emerald-400 flex items-center justify-center shadow-lg shadow-sky-500/30">
                <Snowflake className="w-6 h-6 text-white" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-amber-400 border-2 border-slate-900 flex items-center justify-center">
                <Zap className="w-2.5 h-2.5 text-slate-900" strokeWidth={3} />
              </div>
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-slate-100 tracking-tight">
                CoolSim · 空调能耗模拟器
              </h1>
              <p className="text-xs text-slate-400">
                找到夏天最省电又舒适的空调使用方案
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/60 border border-slate-700/60 text-xs text-slate-300">
              <Info className="w-3.5 h-3.5 text-sky-400" />
              模拟 24 小时，1 分钟步长 · 共 1440 个数据点
            </div>
            <button
              onClick={() => simulate()}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-400 hover:to-emerald-400 text-white font-semibold text-sm shadow-lg shadow-sky-500/30 transition-all hover:shadow-sky-500/50 hover:shadow-glow active:scale-95"
            >
              <Play className="w-4 h-4" />
              运行模拟
            </button>
            <button
              onClick={() => simulate()}
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-800/60 text-slate-300 hover:bg-slate-700/60 border border-slate-700/60 transition-all"
              title="重新模拟"
            >
              <RefreshCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1600px] mx-auto px-6 pt-6">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <aside className="xl:col-span-5 space-y-6">
            <RoomParams />
            <OutdoorTemp />
            <AcSchedule />
          </aside>

          <main className="xl:col-span-7 space-y-6">
            {currentResult ? (
              <>
                <TempChart
                  result={currentResult}
                  compareResults={savedResults.filter(
                    (r) => r.schemeId !== currentResult.schemeId,
                  )}
                />
                <EnergyStats stats={currentResult.stats} />
              </>
            ) : (
              <div className="rounded-2xl bg-slate-800/40 border border-slate-700/50 p-16 text-center">
                <Snowflake className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <div className="text-lg text-slate-400 mb-2">准备开始模拟</div>
                <div className="text-sm text-slate-500 mb-6">
                  配置好左侧参数后，点击「运行模拟」查看温度变化曲线
                </div>
                <button
                  onClick={simulate}
                  className="px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-semibold text-sm transition-all shadow-lg shadow-sky-500/30"
                >
                  开始首次模拟
                </button>
              </div>
            )}

            <ComparePanel />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {quickTips.map((t, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-gradient-to-br from-slate-800/60 to-slate-900/40 border border-slate-700/40 flex items-start gap-3 hover:border-slate-600 transition-colors"
                >
                  <span className="text-2xl">{t.icon}</span>
                  <div>
                    <div className="text-xs text-slate-500 mb-0.5 uppercase tracking-wider font-semibold">
                      省电技巧 {idx + 1}
                    </div>
                    <div className="text-sm text-slate-300 leading-relaxed">
                      {t.text}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </main>
        </div>
      </div>

      <footer className="mt-16 text-center text-xs text-slate-600">
        <p>
          CoolSim 基于简化热力学模型估算 ·
          实际电费受房间气密性、空调老化、家电散热等影响
        </p>
        <p className="mt-1">
          建议作为方案对比参考 · 国家推荐夏季空调设定温度：26℃
        </p>
      </footer>
    </div>
  );
}
