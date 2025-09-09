<script setup lang="ts">
import { Welcome } from 'vue-element-plus-x'
defineProps({
  welcomeIcon: {
    type: String,
    default: 'https://camo.githubusercontent.com/4ea7fdaabf101c16965c0bd3ead816c9d7726a59b06f0800eb7c9a30212d5a6a/68747470733a2f2f63646e2e656c656d656e742d706c75732d782e636f6d2f656c656d656e742d706c75732d782e706e67'
  },
  welcomeTitle: {
    type: String,
    default: '欢迎使用 Element Plus X 💖'
  },
  welcomeExtra: {
    type: String,
    default: '副标题'
  },
  welcomeDescription: {
    type: String,
    default: '这是描述信息 ~'
  }
})
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 12px;padding: 20px;">
  
    <Welcome
      :icon="welcomeIcon"
      :title="welcomeTitle"
      :extra="welcomeExtra"
      :description="welcomeDescription"
      />
  </div>
</template>

<style scoped lang="less">

</style>