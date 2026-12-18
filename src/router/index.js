import { createRouter, createWebHistory } from 'vue-router'
import ToolLayout from '@/components/app/ToolLayout.vue'
import { toolIds } from '@/config/tools'
import About from '@/pages/about.vue'
import Disclaimer from '@/pages/disclaimer.vue'
import Index from '@/pages/index.vue'
import Introduction from '@/pages/introduction.vue'
import StepOne from '@/pages/step-1.vue'
import StepTwo from '@/pages/step-2.vue'
import StepThree from '@/pages/step-3.vue'

const APP_TITLE = 'Direct Online Grondwatereffect Tool (DOG Tool) - 3D grondwater effectberekening van ingrepen'

// Same paths and names as the old app. Everything except home shows in the
// sidebar of the tool layout.
const routes = [
  {
    path: '/',
    name: 'home',
    component: Index,
    meta: { title: 'Home' },
  },
  {
    path: '/',
    component: ToolLayout,
    children: [
      {
        path: 'bijsluiter',
        name: 'disclaimer',
        component: Disclaimer,
        meta: { title: 'Bijsluiter' },
      },
      {
        path: 'about',
        name: 'about',
        component: About,
        meta: { title: 'Over' },
      },
      {
        path: 'tools/:config',
        name: 'tool-introduction',
        component: Introduction,
        meta: { title: 'Introductie' },
      },
      {
        path: 'tools/:config/step-1',
        name: 'tool-step-1',
        component: StepOne,
        meta: { step: 1, title: 'Stap 1' },
      },
      {
        path: 'tools/:config/step-2',
        name: 'tool-step-2',
        component: StepTwo,
        meta: { step: 2, title: 'Stap 2' },
      },
      {
        path: 'tools/:config/step-3',
        name: 'tool-step-3',
        component: StepThree,
        meta: { step: 3, title: 'Stap 3' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: { name: 'home' },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach(to => {
  const isToolRoute = 'config' in to.params
  if (isToolRoute && !toolIds.includes(to.params.config)) {
    return { name: to.name, params: { config: toolIds[0] } }
  }

  if (isToolRoute) {
    useToolStore().setTool(to.params.config)
  }

  if (to.name === 'tool-introduction') {
    useToolStore().reset()
    useMapStore().reset()
    useSelectionsStore().reset()
    useProfileStore().reset()
    useAbstractionStore().reset()
    useDrainageStore().reset()
    useBrlStore().reset()
  }

  if (to.meta.step) {
    useMapStore().setMapIsActive(true)
  }

  document.title = `${to.meta.title} | ${APP_TITLE}`
})

export default router
