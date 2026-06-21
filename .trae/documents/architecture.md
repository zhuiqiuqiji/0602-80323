## 1. 架构设计

```mermaid
flowchart LR
    subgraph "前端 (Vue 3 + Vite)"
        A["App.vue 主入口"] --> B["GameBoard.vue 游戏主组件"]
        B --> C["物理引擎模块 (usePhysics.ts)"]
        B --> D["渲染模块 (Canvas/SVG)"]
        B --> E["交互控制模块 (useControls.ts)"]
        B --> F["游戏状态管理 (useGameState.ts)"]
    end
    G["localStorage 本地存储"] --> F
```

## 2. 技术描述

- **前端框架**：Vue 3 + TypeScript + Vite
- **样式方案**：Tailwind CSS 3
- **渲染方式**：Canvas 2D（用于高性能球体运动渲染）
- **状态管理**：Vue Composition API + Composables
- **数据存储**：localStorage（保存最佳杆数记录）
- **物理引擎**：自研简易 2D 物理引擎（碰撞检测、摩擦力、反弹）

## 3. 目录结构

```
src/
├── components/
│   ├── GameBoard.vue      # 游戏主画布组件
│   ├── GameInfo.vue       # 游戏信息面板
│   ├── GameOver.vue       # 游戏结束弹窗
│   └── PowerBar.vue       # 力度条组件
├── composables/
│   ├── usePhysics.ts      # 物理引擎逻辑
│   ├── useGameState.ts    # 游戏状态管理
│   └── useControls.ts     # 交互控制逻辑
├── types/
│   └── game.ts            # 类型定义
├── utils/
│   └── constants.ts       # 游戏常量配置
├── App.vue
├── main.ts
└── style.css
```

## 4. 核心数据模型

### 4.1 球体类型定义

```typescript
interface Ball {
  id: string;
  x: number;           // x 坐标
  y: number;           // y 坐标
  vx: number;          // x 方向速度
  vy: number;          // y 方向速度
  radius: number;      // 半径
  color: string;       // 颜色
  isCue: boolean;      // 是否白球
  isPotted: boolean;   // 是否入袋
  rotation: number;    // 旋转角度（视觉效果）
}
```

### 4.2 球桌配置

```typescript
interface TableConfig {
  width: number;       // 桌宽
  height: number;      // 桌高
  borderWidth: number; // 边框宽度
  pocketRadius: number;// 球袋半径
  pockets: Pocket[];   // 球袋位置
}

interface Pocket {
  x: number;
  y: number;
  radius: number;
}
```

### 4.3 游戏状态

```typescript
interface GameState {
  balls: Ball[];
  strokes: number;           // 当前杆数
  bestStrokes: number | null;// 最佳杆数
  isPlaying: boolean;        // 是否有球在运动
  isGameOver: boolean;       // 游戏是否结束
  isAiming: boolean;         // 是否在瞄准状态
  aimAngle: number;          // 瞄准角度
  power: number;             // 力度 0-100
}
```

## 5. 物理引擎核心算法

### 5.1 球体碰撞检测
- 两球圆心距小于等于两球半径之和时判定碰撞
- 使用弹性碰撞公式计算碰撞后的速度

### 5.2 边界反弹
- 球碰到球桌边框时反弹，速度乘以反弹系数
- 球碰到球袋时检测是否入袋

### 5.3 摩擦力
- 每帧速度乘以摩擦系数模拟减速
- 速度低于阈值时停止运动

### 5.4 入袋检测
- 球心与球袋中心距离小于球袋半径时判定入袋
- 入袋的球从球桌移除（标记为 isPotted）

## 6. 关键技术点

1. **Canvas 渲染**：使用 requestAnimationFrame 实现 60fps 流畅动画
2. **物理步进**：固定时间步长更新物理状态，保证不同设备一致性
3. **碰撞响应**：采用 impulse-based 碰撞响应，防止球体穿透
4. **状态管理**：使用 Vue 响应式数据管理游戏状态
5. **性能优化**：仅在有球运动时执行物理计算
