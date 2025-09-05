<script setup lang="ts">
import { ref } from 'vue'
import { Thinking, BubbleList } from 'vue-element-plus-x';
import EXMarkdown from './EXMarkdown.vue'
import type { BubbleListItemProps, BubbleListProps } from 'vue-element-plus-x/types/BubbleList';



type listType = BubbleListItemProps & {
  id: string,
  placement: 'end' | 'start',
  avatar: string,
  loading: boolean,
  shape: 'round' | 'square',
  content: {
    content: string;
    reasoning?: string;
  }, //对象
  avatarSize: string,
};
defineProps<{
  items: BubbleListProps<listType>['list'];
}>()
const bubbleListRef = ref()


function scrollToTop() {
  bubbleListRef.value.scrollToTop();
}

function scrollBottom() {
  bubbleListRef.value.scrollToBottom();
}

function scrollToBubble(index: number) {
  bubbleListRef.value.scrollToBubble(index);
}
defineExpose({
  scrollToTop,
  scrollBottom,
  scrollToBubble
})

</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <!-- Avatar and Placement 左侧 -->
    <BubbleList ref="bubbleListRef" :list="items" max-height="calc(100vh - 140px - 1rem - 136px - 40px)">

      <template  #header="{ item }">
        <Thinking
v-if="item.content.reasoning && item.content.reasoning!==''"
:auto-collapse="true" :content="item.content.reasoning"
          :status="item.content.content && item.content.content.trim() !== '' ? 'end' : 'start'" />
      </template>
      <template #content="{ item }">
        <EXMarkdown :markdown="item.content.content" />
      </template>
      <!-- 
      <template #content>
        <EXMarkdown :markdown="item.content.content" />
      </template> -->
    </BubbleList>
    <!-- <template v-for="(item) in items">

      <Bubble
v-if="item.placement === 'start'" :key="`${item.id}-start`" :content="item.content.content"
        :placement="item.placement" :avatar="item.avatar||avatarAI" avatar-size="48px">
        <template v-if="item.content.reasoning" #header>
          <Thinking
:auto-collapse="true" :content="item.content.reasoning"
            :status="item.content.content && item.content.content.trim() !== '' ? 'end' : 'start'" />
        </template>
        <template #content>
          <EXMarkdown :markdown="item.content.content" />
        </template>
      </Bubble>
      <Bubble
v-else :key="`${item.id}-end`" :placement="item.placement"
        :avatar="item.avatar||avatarUser" avatar-size="48px" is-markdown>
        <template #content>
          <EXMarkdown :markdown="item.content.content" />
        </template>
      </Bubble>
    </template> -->


  </div>
</template>
<style scoped>
:deep(.content-wrapper) {
  margin-bottom: 5px;
}
:deep(.el-bubble-list){
  padding: 0 20px;
}
</style>