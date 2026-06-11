## 1. 架构设计

```mermaid
flowchart TD
    A["用户界面层 React 18"] --> B["状态管理层 Zustand"]
    B --> C["模拟引擎层 纯函数算法"]
    C --> D["数据可视化层 Recharts"]
    A --> E["UI 组件库 Tailwind + Lucide Icons"]
    
    subgraph "前端单页应用"
        A
        B
        C
        D
        E
    end
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript + Vite
- **样式方案**：tailwindcss@3（深色仪表盘主题）
- **状态管理**：zustand（集中管理房间参数、空调方案、模拟结果）
- **图表库**：recharts（折线图、面积图、柱状图）
- **图标库**：lucide-react
- **初始化工具**：vite-init（react-ts 模板）
- **后端**：无（纯前端应用，所有计算在浏览器端完成）
- **数据持久化**：localStorage（保存用户方案）

## 3. 核心模块结构

| 模块路径 | 职责说明 |
|----------|---------|
| `src/utils/simulation.ts` | 温度模拟核心算法、能耗计算 |
| `src/store/index.ts` | Zustand 全局状态：参数、方案、结果 |
| `src/components/RoomParams.tsx` | 房间物理参数设置 |
| `src/components/OutdoorTemp.tsx` | 外界温度曲线配置 |
| `src/components/AcSchedule.tsx` | 空调开关时段与参数配置 |
| `src/components/TempChart.tsx` | 室内/外温度+空调运行状态图表 |
| `src/components/EnergyStats.tsx` | 耗电量与电费统计面板 |
| `src/components/ComparePanel.tsx` | 多方案对比组件 |
| `src/types/index.ts` | TypeScript 类型定义 |
| `src/pages/Home.tsx` | 首页：整合所有子组件 |

## 4. 类型定义

```typescript
// 房间参数
interface RoomParams {
  area: number;        // 面积 (㎡)
  height: number;      // 层高 (m)
  initialTemp: number; // 初始温度 (℃)
  insulation: number;  // 隔热系数 0-1（1=最好）
  orientation: 'north' | 'south' | 'east' | 'west';
  windowArea: number;  // 窗户面积占比
}

// 外界温度（24小时，每小时一个点）
type OutdoorCurve = number[]; // 长度24，索引=小时

// 空调时段配置
interface AcPeriod {
  id: string;
  startHour: number;   // 开始时间 (0-23)
  endHour: number;     // 结束时间 (0-23)
  targetTemp: number;  // 目标温度 (℃)
  fanSpeed: 'low' | 'medium' | 'high' | 'auto';
}

// 空调参数
interface AcSpec {
  coolingPower: number;   // 制冷量 (W)
  ratedPower: number;     // 额定输入功率 (W)
  cop: number;            // 能效比 COP
}

// 单个方案
interface Scheme {
  id: string;
  name: string;
  room: RoomParams;
  outdoor: OutdoorCurve;
  acPeriods: AcPeriod[];
  acSpec: AcSpec;
  electricityPrice: number; // 电价 (元/kWh)
}

// 模拟结果 - 每分钟一条
interface SimPoint {
  minute: number;       // 0 - 1440 (24h)
  hourLabel: string;    // "HH:MM"
  outdoorTemp: number;  // 室外温度
  indoorTemp: number;   // 室内温度
  acRunning: boolean;   // 空调是否运行
  powerDraw: number;    // 瞬时功率 (W)
}

// 统计结果
interface SimStats {
  totalEnergyKwh: number;     // 累计耗电量 kWh
  totalCost: number;          // 电费 元
  runHours: number;           // 运行时长 小时
  comfortScore: number;       // 舒适度评分 0-100
  avgIndoorTemp: number;      // 平均室内温度
  tempVariance: number;       // 温度波动方差
}
```

## 5. 模拟算法说明

### 5.1 温度变化模型
采用简化热力学模型，时间步长 = 1 分钟：

- **热渗透**：室温和室外温差驱动的热量流入  
  `Q_in = k * (T_out - T_in) / insulation`  
  k 为基于面积/层高的传热系数

- **太阳辐射得热**：根据朝向和窗户面积加成（中午时段最大）

- **空调制冷功率**：当 AC 开启且室温 > 目标温度时生效  
  `Q_cool = cop * ratedPower * fanSpeedFactor`  
  低/中/高风速 = 0.7 / 1.0 / 1.3

- **温度更新**：  
  `ΔT = (Q_in - Q_cool) / (空气密度 * 体积 * 比热容)`

### 5.2 能耗计算
- 空调运行时累积功率 → `kWh = Σ(ratedPower × fanFactor) × (1/60) / 1000`
- 考虑启停损耗：启停瞬间按额定功率的 1.5× 持续 3 分钟

### 5.3 舒适度评分
- 目标温度区间 24-26℃ 为最佳（权重高）
- 温度波动越小分越高
- 超出 22-28℃ 范围扣分
