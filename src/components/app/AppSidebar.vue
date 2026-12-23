<template>
  <v-navigation-drawer border="e" class="pa-2" permanent :width="580">
    <v-row class="fill-height" density="compact">
      <v-col :cols="12">
        <sidebar-progress v-if="route.meta.step" class="px-4" />

        <router-view v-slot="{ Component }">
          <transition mode="out-in" :name="transitionName">
            <component :is="Component" class="flex-grow-1" />
          </transition>
        </router-view>
      </v-col>
    </v-row>
  </v-navigation-drawer>
</template>

<script setup>
  const route = useRoute()
  const router = useRouter()
  const transitionName = ref('slide-right')

  // Slide left when going forward through the steps, right when going back.
  const removeGuard = router.beforeEach((to, from) => {
    const toStep = to.meta.step
    const fromStep = from.meta.step
    transitionName.value = (toStep && fromStep && toStep < fromStep) || (!toStep && fromStep) ? 'slide-right' : 'slide-left'
  })

  onBeforeUnmount(removeGuard)
</script>

<style>
  /* Vuetify 2 reset headings and gave paragraphs a bottom margin. */
  .v-navigation-drawer :is(h1, h2, h3, h4, h5, h6) {
    margin: 0;
  }

  .v-navigation-drawer p {
    margin: 0 0 16px;
  }

  .slide-left-enter-active,
  .slide-left-leave-active,
  .slide-right-enter-active,
  .slide-right-leave-active {
    transition-duration: 0.3s;
    transition-property: height, opacity, transform;
    transition-timing-function: ease;
    overflow: hidden;
  }

  .slide-left-enter-from,
  .slide-right-leave-active {
    opacity: 0;
    transform: translate(2em, 0);
  }

  .slide-left-leave-active,
  .slide-right-enter-from {
    opacity: 0;
    transform: translate(-2em, 0);
  }
</style>
