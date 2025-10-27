<!--
 $ @Date: 2024-01-31 17:46:15
 $ @LastEditors: OBKoro1
 $ @LastEditTime: 2024-02-01 17:27:47
 -->

<template>
  <div class="layout">
    <headerCom></headerCom>
    <router-view v-slot="{ Component }">
      <component :is="Component" />
    </router-view>
  </div>
</template>

<script setup>
import headerCom from "@/components//layout/header.vue";
</script>


<style lang="scss" scoped>
.layout {
  width: 100%;
  height: 100%;
  overflow: hidden;
}
</style>
