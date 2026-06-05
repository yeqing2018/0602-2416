<script setup lang="ts">
import { ref } from 'vue'
import { Play, Target, Info, Star } from 'lucide-vue-next'

const emit = defineEmits<{
  startGame: []
  selectLevel: []
}>()

const showInstructions = ref(false)
</script>

<template>
  <div class="min-h-screen w-full flex flex-col items-center justify-center p-6 relative overflow-hidden">
    <div class="absolute inset-0 overflow-hidden">
      <div class="absolute inset-0 bg-gradient-to-br from-emerald-900 via-green-800 to-emerald-950"></div>
      <div class="absolute top-0 left-0 w-full h-full opacity-30">
        <div
          v-for="i in 30"
          :key="i"
          class="absolute rounded-full"
          :class="i % 2 === 0 ? 'bg-green-500' : 'bg-emerald-400'"
          :style="{
            width: `${20 + Math.random() * 40}px`,
            height: `${20 + Math.random() * 40}px`,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            opacity: 0.3 + Math.random() * 0.3,
            filter: 'blur(8px)'
          }"
        ></div>
      </div>
    </div>

    <div class="relative z-10 max-w-lg w-full">
      <div class="text-center mb-10">
        <div class="relative inline-block mb-6">
          <div class="absolute inset-0 bg-orange-500 blur-3xl opacity-40 animate-pulse"></div>
          <div class="relative w-28 h-28 bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600 rounded-3xl flex items-center justify-center shadow-2xl transform rotate-6 hover:rotate-0 transition-transform duration-500">
            <Target class="w-14 h-14 text-white" />
          </div>
        </div>

        <h1 class="text-5xl font-black text-white mb-3 tracking-tight">
          飞盘高尔夫
        </h1>
        <p class="text-emerald-200 text-lg">
          精准投掷，挑战极限
        </p>
      </div>

      <div class="space-y-4 mb-8">
        <button
          class="w-full group relative overflow-hidden py-5 px-8 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white font-bold text-xl rounded-2xl shadow-2xl transition-all duration-300 hover:scale-105 hover:shadow-orange-500/30 active:scale-95"
          @click="emit('startGame')"
        >
          <div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
          <div class="relative flex items-center justify-center gap-3">
            <Play class="w-7 h-7" />
            <span>开始游戏</span>
          </div>
        </button>

        <button
          class="w-full py-4 px-8 bg-emerald-700/70 hover:bg-emerald-600/70 text-white font-semibold text-lg rounded-2xl backdrop-blur-sm border border-emerald-500/30 transition-all duration-300 hover:scale-105 active:scale-95"
          @click="emit('selectLevel')"
        >
          <div class="flex items-center justify-center gap-3">
            <Star class="w-6 h-6" />
            <span>选择关卡</span>
          </div>
        </button>

        <button
          class="w-full py-4 px-8 bg-slate-800/50 hover:bg-slate-700/50 text-white font-medium text-lg rounded-2xl backdrop-blur-sm border border-slate-600/30 transition-all duration-300 hover:scale-105 active:scale-95"
          @click="showInstructions = true"
        >
          <div class="flex items-center justify-center gap-3">
            <Info class="w-6 h-6" />
            <span>游戏说明</span>
          </div>
        </button>
      </div>

      <div class="bg-emerald-900/40 backdrop-blur-sm rounded-2xl p-6 border border-emerald-700/30">
        <h3 class="text-white font-bold text-lg mb-4 text-center">游戏特色</h3>
        <div class="grid grid-cols-3 gap-4 text-center">
          <div class="p-3">
            <div class="text-3xl mb-2">🎯</div>
            <div class="text-emerald-200 text-sm">精准投掷</div>
          </div>
          <div class="p-3">
            <div class="text-3xl mb-2">🌳</div>
            <div class="text-emerald-200 text-sm">地形挑战</div>
          </div>
          <div class="p-3">
            <div class="text-3xl mb-2">⭐</div>
            <div class="text-emerald-200 text-sm">星级评价</div>
          </div>
        </div>
      </div>
    </div>

    <Transition name="modal">
      <div
        v-if="showInstructions"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div class="absolute inset-0 bg-black/70 backdrop-blur-sm" @click="showInstructions = false"></div>
        <div class="relative w-full max-w-lg bg-gradient-to-br from-emerald-900 to-green-950 rounded-2xl shadow-2xl border border-emerald-700/50 p-8">
          <h2 class="text-2xl font-bold text-white mb-6 text-center">🎮 游戏说明</h2>

          <div class="space-y-4 text-emerald-100">
            <div class="flex gap-4 items-start">
              <div class="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center flex-shrink-0 font-bold">1</div>
              <div>
                <h3 class="font-bold text-white">瞄准</h3>
                <p class="text-sm">在飞盘位置按住鼠标/手指，向反方向拖拽调整投掷角度</p>
              </div>
            </div>

            <div class="flex gap-4 items-start">
              <div class="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center flex-shrink-0 font-bold">2</div>
              <div>
                <h3 class="font-bold text-white">控力</h3>
                <p class="text-sm">拖拽距离决定力度，观察力度条和预测轨迹调整最佳力度</p>
              </div>
            </div>

            <div class="flex gap-4 items-start">
              <div class="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center flex-shrink-0 font-bold">3</div>
              <div>
                <h3 class="font-bold text-white">发射</h3>
                <p class="text-sm">松开鼠标/手指发射飞盘，观察飞盘沿曲线飞行</p>
              </div>
            </div>

            <div class="flex gap-4 items-start">
              <div class="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center flex-shrink-0 font-bold">4</div>
              <div>
                <h3 class="font-bold text-white">入筐</h3>
                <p class="text-sm">让飞盘落入橙色篮筐，用最少的杆数完成所有篮筐</p>
              </div>
            </div>
          </div>

          <div class="mt-6 p-4 bg-emerald-800/50 rounded-xl">
            <h4 class="text-white font-bold mb-2">💡 小提示</h4>
            <ul class="text-emerald-200 text-sm space-y-1">
              <li>• 🌳 树木会反弹飞盘，可以利用反弹</li>
              <li>• 🏖️ 沙坑会减速，尽量避开</li>
              <li>• 💧 水域会让飞盘回到上一落点</li>
              <li>• 右键点击可取消当前瞄准</li>
            </ul>
          </div>

          <button
            class="w-full mt-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all duration-200"
            @click="showInstructions = false"
          >
            知道了
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>
