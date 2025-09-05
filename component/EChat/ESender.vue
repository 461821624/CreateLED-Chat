<template>
  <EditorSender
ref="editorSenderRef" variant='updown' :placeholder="placeholder" :loading="senderLoading"
    :disabled="senderDisabled" :clearable="senderClearable" submit-type='enter' @submit="handleSubmit">
    <template #header>
      <slot name="header" />
    </template>
    <template #prefix>
      <slot name="prefix" />
    </template>
  </EditorSender>
</template>

<script setup lang="ts">
import { EditorSender } from 'vue-element-plus-x'
import type { SubmitResult } from 'vue-element-plus-x/types/EditorSender'
const editorSenderRef = ref()
defineProps({
  placeholder: {
    type: String,
    default: '在此输入你的问题'
  },
  senderLoading: {
    type: Boolean,
    default: false
  },
  senderDisabled: {
    type: Boolean,
    default: false
  },
  senderClearable: {
    type: Boolean,
    default: true
  },
})

const emit = defineEmits(['submit-sender'])
const handleSubmit = (payload: SubmitResult) => {
  emit('submit-sender', payload)
}
const clear = () => {
  editorSenderRef.value.clear()
}
defineExpose({
  clear
})
</script>