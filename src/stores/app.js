import { cookie } from '@/utils/cookie'

const TERMS_COOKIE = 'gtb_tac_accepted'

export const useAppStore = defineStore('app', () => {
  const termsAndConditionsAccepted = ref(Boolean(cookie(TERMS_COOKIE)))
  const toastMessage = ref(null)

  function setTermsAndConditionsAccepted (accepted) {
    cookie(TERMS_COOKIE, accepted, 1)
    termsAndConditionsAccepted.value = accepted
  }

  function setToastMessage ({ type, text }) {
    toastMessage.value = { type, text }
  }

  function resetToastMessage () {
    toastMessage.value = null
  }

  return {
    termsAndConditionsAccepted,
    toastMessage,
    setTermsAndConditionsAccepted,
    setToastMessage,
    resetToastMessage,
  }
})
