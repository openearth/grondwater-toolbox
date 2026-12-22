/**
 * plugins/vuetify.ts
 *
 * Framework documentation: https://vuetifyjs.com`
 */

// Composables
import { createVuetify } from 'vuetify'
// Styles
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'

// https://vuetifyjs.com/en/introduction/why-vuetify/#feature-guides
export default createVuetify({
  display: {
    thresholds: { xs: 0, sm: 600, md: 960, lg: 1264, xl: 1904, xxl: 2560 },
  },
  defaults: {
    VTextField: { variant: 'underlined', color: 'primary' },
    VSelect: { variant: 'underlined', color: 'primary' },
  },
  theme: {
    defaultTheme: 'deltares',
    themes: {
      deltares: {
        dark: false,
        colors: {
          primary: '#008fc5',
          secondary: '#ff6200',
          accent: '#66bbdc',
          error: '#de071c',
          info: '#134fff',
          success: '#028200',
          warning: '#f79502',
        },
      },
    },
  },
})
