// VITE_ values are built into the bundle and are public. Never put a secret here.
const values = {
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
  VITE_AUTH0_DOMAIN: import.meta.env.VITE_AUTH0_DOMAIN,
  VITE_AUTH0_CLIENT_ID: import.meta.env.VITE_AUTH0_CLIENT_ID,
  VITE_AUTH0_AUDIENCE: import.meta.env.VITE_AUTH0_AUDIENCE,
}

export const missingEnv = Object.entries(values)
  .filter(([, value]) => !value)
  .map(([name]) => name)

export const env = {
  apiBaseUrl: (values.VITE_API_BASE_URL ?? '').replace(/\/+$/, ''),
  auth0Domain: values.VITE_AUTH0_DOMAIN ?? '',
  auth0ClientId: values.VITE_AUTH0_CLIENT_ID ?? '',
  auth0Audience: values.VITE_AUTH0_AUDIENCE ?? '',
}
