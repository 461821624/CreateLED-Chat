<script setup lang="ts">
import { XMarkdown } from 'vue-element-plus-x'
defineProps({
  markdown: {
    type: String,
    default: ''
  },
})


</script>

<template>
    <XMarkdown :markdown="markdown" class="vp-raw" />
</template>