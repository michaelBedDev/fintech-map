declare global {
  interface Window {
    /** La define /config.js, que en el servidor depende del entorno. */
    FINXMAP_CONFIG?: { clerkPublishableKey?: string };
  }
}

function required(name: string, value: string | undefined): string {
  if (!value) throw new Error(`Falta ${name}`);
  return value;
}

export const env = {
  clerkPublishableKey: required(
    "la clave pública de Clerk (en desarrollo, VITE_CLERK_PUBLISHABLE_KEY en web/.env.local)",
    window.FINXMAP_CONFIG?.clerkPublishableKey ||
      import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
  ),
};
