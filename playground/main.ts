import { createApp } from 'vue'
import CgxUI from '../src/index'
import { initTheme } from '../src/composables/use-theme'
import App from './App.vue'
import './playground.css'

initTheme()

createApp(App).use(CgxUI).mount('#app')
