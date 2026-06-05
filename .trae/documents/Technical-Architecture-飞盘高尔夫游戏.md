## 1. 架构设计

```mermaid
graph TD
    A["App.vue (主应用)"] --> B["GameCanvas.vue (游戏画布)"]
    A --> C["GameHUD.vue (界面信息)"]
    A --> D["LevelSelect.vue (关卡选择)"]
    A --> E["VictoryModal.vue (胜利弹窗)"]
    B --> F["useGameEngine.ts (游戏引擎)"]
    F --> G["usePhysics.ts (物理系统)"]
    F --> H["useRenderer.ts (渲染系统)"]
    F --> I["useCollision.ts (碰撞检测)"]
    F --> J["levels.ts (关卡数据)"]
    C --> K["useGameState.ts (状态管理)"]
    D --> J
    E --> K
```

## 2. 技术描述

- **前端框架**：Vue 3.4 + TypeScript + Vite 5.0
- **样式方案**：CSS3 + TailwindCSS 3.4 (响应式布局)
- **渲染技术**：HTML5 Canvas 2D API (高性能游戏渲染)
- **状态管理**：Vue Composition API + Pinia (可选，按需使用)
- **动画系统**：requestAnimationFrame + 自定义物理引擎
- **初始化工具**：Vite create vue 脚手架

## 3. 项目结构

```
飞盘高尔夫/
├── src/
│   ├── components/
│   │   ├── GameCanvas.vue      # 游戏画布主组件
│   │   ├── GameHUD.vue         # 顶部信息栏
│   │   ├── ControlBar.vue      # 底部控制栏
│   │   ├── LevelSelect.vue     # 关卡选择弹窗
│   │   ├── VictoryModal.vue    # 胜利结算弹窗
│   │   └── PowerIndicator.vue  # 力度指示器
│   ├── composables/
│   │   ├── useGameEngine.ts    # 游戏引擎核心
│   │   ├── usePhysics.ts       # 物理模拟系统
│   │   ├── useRenderer.ts      # Canvas渲染系统
│   │   ├── useCollision.ts     # 碰撞检测系统
│   │   └── useGameState.ts     # 游戏状态管理
│   ├── data/
│   │   └── levels.ts           # 关卡配置数据
│   ├── types/
│   │   └── game.ts             # TypeScript类型定义
│   ├── utils/
│   │   └── math.ts             # 数学工具函数
│   ├── App.vue                 # 根组件
│   ├── main.ts                 # 入口文件
│   └── style.css               # 全局样式
├── public/
│   └── assets/                 # 静态资源
├── index.html
├── package.json
├── vite.config.ts
└── tsconfig.json
```

## 4. 核心数据结构

### 4.1 类型定义

```typescript
// 飞盘状态
interface Disc {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  angularVelocity: number;
  isFlying: boolean;
  trail: { x: number; y: number }[];
}

// 投掷参数
interface ThrowParams {
  angle: number;      // 弧度
  power: number;      // 0-1
  startX: number;
  startY: number;
}

// 地形元素
interface TerrainElement {
  type: 'tree' | 'sand' | 'water' | 'bunker';
  x: number;
  y: number;
  radius: number;
  points?: { x: number; y: number }[]; // 多边形地形
}

// 篮筐
interface Basket {
  x: number;
  y: number;
  radius: number;
  par: number;       // 标准杆
}

// 关卡
interface Level {
  id: number;
  name: string;
  description: string;
  par: number;        // 总标准杆
  startPosition: { x: number; y: number };
  baskets: Basket[];
  terrain: TerrainElement[];
  boundaries: { x: number; y: number; width: number; height: number };
  unlocked: boolean;
  bestScore?: number;
  stars?: number;     // 0-3星
}

// 游戏状态
interface GameState {
  currentLevel: number;
  currentBasket: number;
  totalStrokes: number;
  basketStrokes: number[];
  isAiming: boolean;
  isThrowing: boolean;
  throwParams: ThrowParams | null;
  gameStatus: 'menu' | 'playing' | 'completed';
}
```

## 5. 核心模块说明

### 5.1 物理引擎 (usePhysics.ts)
- **重力模拟**：恒定向下加速度，模拟真实抛射曲线
- **空气阻力**：与速度平方成正比的阻尼系数
- **升力效应**：飞盘旋转产生的伯努利效应，使飞行曲线更平缓
- **碰撞反弹**：碰撞后速度衰减，法向反射
- **地面摩擦**：落地后滚动阻力，逐渐停止
- **积分方法**：Verlet积分，稳定高效

### 5.2 碰撞检测 (useCollision.ts)
- **圆形碰撞**：飞盘与树木、篮筐的圆形检测
- **多边形碰撞**：飞盘与不规则地形（沙坑、水域）的SAT检测
- **边界检测**：飞盘出界判定与重置
- **入筐判定**：飞盘中心进入篮筐半径范围

### 5.3 渲染系统 (useRenderer.ts)
- **分层渲染**：地形层 → 障碍层 → 飞盘层 → 特效层 → UI层
- **草地纹理**：渐变 + 噪声生成自然草地效果
- **飞盘动画**：旋转、拖尾、阴影
- **粒子特效**：入筐庆祝、落地尘土
- **轨迹预测**：拖拽时显示虚线预测轨迹

### 5.4 游戏引擎 (useGameEngine.ts)
- **主循环**：60fps requestAnimationFrame
- **状态机**：idle → aiming → throwing → flying → landed → completed
- **输入处理**：鼠标/触摸事件统一封装
- **关卡流程**：逐洞推进，完成检测

## 6. 物理参数

| 参数 | 数值 | 说明 |
|------|------|------|
| 重力 | 980 px/s² | 向下加速度 |
| 空气阻力 | 0.015 | 速度衰减系数 |
| 升力系数 | 0.008 | 旋转产生的升力 |
| 最大力度 | 1200 px/s | 满力度初速度 |
| 碰撞恢复 | 0.6 | 弹性系数 |
| 地面摩擦 | 0.98 | 滚动衰减 |
| 沙坑阻力 | 0.85 | 沙坑额外减速 |
| 飞盘半径 | 12 px | 碰撞检测半径 |
| 篮筐半径 | 25 px | 入筐判定半径 |

## 7. 渲染性能优化
- **脏矩形渲染**：仅重绘变化区域
- **对象池**：粒子和拖尾点复用
- **离屏Canvas**：静态地形预渲染
- **帧率控制**：移动端可降为30fps
- **requestAnimationFrame**：与显示器刷新率同步
