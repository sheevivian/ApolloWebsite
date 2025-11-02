<script setup>
import Homepage from '@/components/Homepage.vue';
import { onMounted } from 'vue';

onMounted(()=>{
  window.scrollTo({ top: 0, behavior: 'smooth' });
})
</script>

<template>
  <div class="homePage">
    <Homepage/>
  </div>

</template>

<style>
  .homePage{
    background-color: black;
    height: auto;
    width: 100%;
  }
</style>
