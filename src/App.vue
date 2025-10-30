<template>
  <TopBar/>
  <Homepage/>
   <router-view />
</template>

<script>
import Homepage from './components/Homepage.vue';
import TopBar from './components/TopBar.vue'

export default {
  name: 'App',
  components: {
    TopBar,
    Homepage
  }
}
</script>

<style>
* {
      margin: 0;
      padding: 0;
    }

    body {
      background: black;
      height: 200vh;
      width: 100%;
      font-family: font1;
    }
</style>
