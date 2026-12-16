import {
  signup,
  login,
  logout,
  getUser,
  oauthLogin,
  handleAuthCallback,
  acceptInvite,
  recoverPassword,
  refreshSession,
  getSettings,
} from '@netlify/identity'

declare global {
  interface Window {
    SupFlowNetlifyAuth?: {
      signup: typeof signup
      login: typeof login
      logout: typeof logout
      getUser: typeof getUser
      oauthLogin: typeof oauthLogin
      handleAuthCallback: typeof handleAuthCallback
      acceptInvite: typeof acceptInvite
      recoverPassword: typeof recoverPassword
      refreshSession: typeof refreshSession
      getSettings: typeof getSettings
    }
  }
}

window.SupFlowNetlifyAuth = {
  signup,
  login,
  logout,
  getUser,
  oauthLogin,
  handleAuthCallback,
  acceptInvite,
  recoverPassword,
  refreshSession,
  getSettings,
}

window.dispatchEvent(new Event('supflow-auth-ready'))
