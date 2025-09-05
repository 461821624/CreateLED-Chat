<script setup lang="ts">
import type { FilesCardProps } from 'vue-element-plus-x/types/FilesCard';
import { ref } from 'vue';
import { Attachments } from 'vue-element-plus-x';

type SelfFilesCardProps = FilesCardProps & {
  id?: number;
};

const files = ref<SelfFilesCardProps[]>([]);

function handleBeforUpload(file: File) {
  console.log('befor', file);
  if (file.size > 1024 * 1024 * 2) {
    console.log('文件大小不能超过 2MB!');
    return false;
  }
}

async function handleUploadDrop(files: File[] | string, props: Record<string, unknown>) {
  console.log('drop', files);
  console.log('props', props);

  if (files && files.length > 0) {
    if (typeof files[0] === 'object' && 'type' in files[0] && files[0].type === '') {
      console.log('禁止上传文件夹！');
      return false;
    }

    for (let index = 0; index < files.length; index++) {
      const file = files[index];
      await handleHttpRequest({ file :file as File});
    }
  }
}

async function handleHttpRequest(options: { file: File; }) {
  const formData = new FormData();
  formData.append('file', options.file);
  console.log('上传中');

  setTimeout(() => {
    const res = {
      message: '文件上传成功',
      fileName: options.file.name,
      uid: options.file.uid,
      fileSize: options.file.size,
      imgFile: options.file
    };
    files.value.push({
      id: files.value.length,
      uid: res.uid,
      name: res.fileName,
      fileSize: res.fileSize,
      imgFile: res.imgFile,
      showDelIcon: true,
      imgVariant: 'square'
    });
    console.log('上传成功', res);
  }, 1000);
}

function handleDeleteCard(item: SelfFilesCardProps) {
  files.value = files.value.filter((items) => items.id !== item.id);
  console.log('delete', item);
}
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 12px;padding: 12px;">
    <Attachments
:http-request="handleHttpRequest" :items="files" drag :before-upload="handleBeforUpload"
      :hide-upload="false" @upload-drop="handleUploadDrop" @delete-card="handleDeleteCard" />
  </div>
</template>

<style scoped lang="less"></style>