<script setup lang="ts">
import type { ConversationItem, ConversationMenuCommand } from 'vue-element-plus-x/types/Conversations';
import { Conversations } from 'vue-element-plus-x';
const props = defineProps({
  items: {
    type: Array as PropType<ConversationItem<{ id: string; label: string }>[]>,
    default: () => []
  },
  loadMoreItems: {
    type: Function as PropType<() => Promise<ConversationItem<{ id: string; label: string }>[]>>,
    default: () => Promise.resolve([])
  },
  isLoading: {
    type: Boolean,
    default: false
  },
  currentChatId: {
    type: String,
    default: ''
  },
})
const emit = defineEmits(['menu-command', 'conversation-change']);
const handleMenuCommand = (command: ConversationMenuCommand,
  item: ConversationItem) => {
  emit('menu-command', command, item);
}
const conversationsChange = (item: ConversationItem<{ id: string; label: string }>) => {
  emit('conversation-change', item);
}
const activeConversation =ref('')
// watch(() => props.items, (newVal: ConversationItem<{ id: string; label: string }>[]) => {
//   if (newVal.length) {
//     activeConversation.value = newVal[0]?.id || ''
//   }
// })
watch(() => props.currentChatId, (newVal: string) => {
  // if (newVal) {
    activeConversation.value = newVal
  // }
})

</script>

<template>
  <Conversations
v-model:active="activeConversation" class="conversations" :items="items" groupable :label-max-width="200"
    :show-to-top-btn="true" show-built-in-menu :show-tooltip="true" row-key="id" tooltip-placement="right" :tooltip-offset="35"
    :load-more="loadMoreItems" :load-more-loading="isLoading" @menu-command="handleMenuCommand" @change="conversationsChange"/>

</template>

<style scoped>
.conversations{
  width: 100%;
}
</style>