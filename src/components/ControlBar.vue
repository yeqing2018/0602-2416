<script setup lang="ts">
import { RotateCcw, Undo2, Home, Grid3X3, Volume2, VolumeX } from 'lucide-vue-next'
import { ref } from 'vue'

const props = defineProps<{
  disabled: boolean
  canUndo: boolean
}>()

const emit = defineEmits<{
  reset: []
  undo: []
  menu: []
  levelSelect: []
}>()

const isMuted = ref(false)
</script>

<template>
  <div class="w-full bg-gradient-to-r from-slate-800/90 to-slate-900/90 backdrop-blur-sm rounded-xl p-3 shadow-lg border border-slate-700/50">
    <div class="flex items-center justify-center gap-3 flex-wrap">
      <button
        class="control-btn"
        :disabled="disabled"
        @click="emit('menu')"
        title="返回菜单"
      >
        <Home class="w-5 h-5" />
        <span>菜单</span>
      </button>

      <button
        class="control-btn"
        :disabled="disabled"
        @click="emit('levelSelect')"
        title="选择关卡"
      >
        <Grid3X3 class="w-5 h-5" />
        <span>关卡</span>
      </button>

      <div class="w-px h-8 bg-slate-600 mx-2"></div>

      <button
        class="control-btn"
        :disabled="disabled"
        @click="emit('reset')"
        title="重置关卡"
      >
        <RotateCcw class="w-5 h-5" />
        <span>重置</span>
      </button>

      <button
        class="control-btn"
        :disabled="disabled || !canUndo"
        @click="emit('undo')"
        title="撤销上一杆"
      >
        <Undo2 class="w-5 h-5" />
        <span>撤销</span>
      </button>

      <div class="w-px h-8 bg-slate-600 mx-2"></div>

      <button
        class="control-btn"
        @click="isMuted = !isMuted"
        :title="isMuted ? '取消静音' : '静音'"
      >
        <VolumeX v-if="isMuted" class="w-5 h-5" />
        <Volume2 v-else class="w-5 h-5" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.control-btn {
  @apply flex items-center gap-2 px-4 py-2.5 bg-slate-700/50 hover:bg-slate-600/70
         text-white rounded-lg transition-all duration-200 font-medium text-sm
         disabled:opacity-50 disabled:cursor-not-allowed
         hover:scale-105 active:scale-95;
}
</style>
