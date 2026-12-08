import { createApp } from 'vue'
import CgxUI from '../src/index'
import { initTheme } from '../src/composables/use-theme'
import DocsApp from './docs/DocsApp.vue'
import './playground.css'
import './docs/docs.css'

initTheme()

createApp(DocsApp).use(CgxUI).mount('#app')
