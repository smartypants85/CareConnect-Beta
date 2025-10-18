import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import * as Localization from 'expo-localization'

const resources = {
  en: {
    translation: {
      welcome: 'Find culturally competent care near you',
      intro: 'Search for providers by specialty, name, or condition. Care Connect helps you find equitable, affordable care.',
      searchPlaceholder: 'Search by specialty, name, or condition',
      locationPlaceholder: 'City, state or ZIP',
      useLocation: 'Use my location',
      search: 'SEARCH',
      login: 'Log in',
      signup: 'Sign up',
      guest: 'Continue as guest'
    }
  },
  es: {
    translation: {
      welcome: 'Encuentra atención culturalmente competente cerca de ti',
      intro: 'Busca proveedores por especialidad, nombre o condición. Care Connect te ayuda a encontrar atención equitativa y asequible.',
      searchPlaceholder: 'Buscar por especialidad, nombre o condición',
      locationPlaceholder: 'Ciudad, estado o código postal',
      useLocation: 'Usar mi ubicación',
      search: 'BUSCAR',
      login: 'Iniciar sesión',
      signup: 'Regístrate',
      guest: 'Continuar como invitado'
    }
  }
}

const locale = (Localization.locale || 'en').split('-')[0]
const languageTag = Object.keys(resources).includes(locale) ? locale : 'en'

i18n.use(initReactI18next).init({
  resources,
  lng: languageTag,
  interpolation: { escapeValue: false },
})

export default i18n
