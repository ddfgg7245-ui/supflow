import type { UserSignupEvent } from '@netlify/functions'

// Assigne le rôle "student" à l'inscription (effectif à la connexion suivante ou au rafraîchissement du jeton).
export default {
  userSignup(event: UserSignupEvent) {
    return {
      user: {
        ...event.user,
        appMetadata: {
          ...event.user.appMetadata,
          roles: ['student'],
        },
      },
    }
  },
}
