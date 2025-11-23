<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useGlobalState } from '@/store'

// 初始化全局状态
const { initializeApp } = useGlobalState()

onMounted(() => {
  initializeApp()
})
</script>

<style lang="less">
#app {
  width: 100%;
  height: 100vh;
  font-family: 'Porsche Next', 'Helvetica Neue', Arial, sans-serif;
}
</style>