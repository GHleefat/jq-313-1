import { Home, Sun, Shield, Layers, ThermometerSun } from "lucide-react";
import { useAppStore } from "@/store";
import type { Orientation } from "@/types";

const orientations: { value: Orientation; label: string }[] = [
  { value: "north", label: "北" },
  { value: "south", label: "南" },
  { value: "east", label: "东" },
  { value: "west", label: "西" },
];

function SliderField({
  icon: Icon,
  label,
  value,
  unit,
  min,
  max,
  step,
  onChange,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2 text-slate-300">
          <Icon className="w-4 h-4 text-sky-400" />
          {label}
        </div>
        <span className="font-semibold text-sky-300 tabular-nums">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-slate-700/60 rounded-full appearance-none cursor-pointer accent-sky-500"
      />
      <div className="flex justify-between text-[11px] text-slate-500">
        <span>
          {min}
          {unit}
        </span>
        <span>
          {max}
          {unit}
        </span>
      </div>
    </div>
  );
}

export default function RoomParams() {
  const room = useAppStore((s) => s.currentScheme.room);
  const setRoom = useAppStore((s) => s.setRoomParams);

  return (
    <div className="rounded-2xl bg-slate-800/40 border border-slate-700/50 p-5 backdrop-blur-sm shadow-lg">
      <div className="flex items-center gap-2 mb-5">
        <div className="w-9 h-9 rounded-xl bg-sky-500/15 flex items-center justify-center">
          <Home className="w-5 h-5 text-sky-400" />
        </div>
        <div>
          <h3 className="font-semibold text-slate-100">房间参数</h3>
          <p className="text-xs text-slate-400">设定房间物理属性</p>
        </div>
      </div>

      <div className="space-y-5">
        <SliderField
          icon={Layers}
          label="房间面积"
          value={room.area}
          unit="㎡"
          min={5}
          max={60}
          step={1}
          onChange={(v) => setRoom({ area: v })}
        />
        <SliderField
          icon={Layers}
          label="层高"
          value={room.height}
          unit="m"
          min={2.2}
          max={4}
          step={0.1}
          onChange={(v) => setRoom({ height: v })}
        />
        <SliderField
          icon={ThermometerSun}
          label="初始温度"
          value={room.initialTemp}
          unit="℃"
          min={20}
          max={38}
          step={0.5}
          onChange={(v) => setRoom({ initialTemp: v })}
        />
        <SliderField
          icon={Shield}
          label="隔热等级"
          value={Math.round(room.insulation * 100)}
          unit="%"
          min={10}
          max={100}
          step={5}
          onChange={(v) => setRoom({ insulation: v / 100 })}
        />
        <SliderField
          icon={Sun}
          label="窗户面积占比"
          value={Math.round(room.windowArea * 100)}
          unit="%"
          min={0}
          max={60}
          step={5}
          onChange={(v) => setRoom({ windowArea: v / 100 })}
        />

        <div className="space-y-2">
          <div className="text-sm text-slate-300 flex items-center gap-2">
            <Sun className="w-4 h-4 text-amber-400" />
            房间朝向
          </div>
          <div className="grid grid-cols-4 gap-2">
            {orientations.map((o) => (
              <button
                key={o.value}
                onClick={() => setRoom({ orientation: o.value })}
                className={`py-2 rounded-lg text-sm font-medium transition-all ${
                  room.orientation === o.value
                    ? "bg-sky-500 text-white shadow-lg shadow-sky-500/30"
                    : "bg-slate-700/40 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
