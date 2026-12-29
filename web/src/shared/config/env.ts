function required(name: string, value: string | undefined): string {
  if (!value) throw new Error(`Falta ${name} en web/.env.local`);
  return value;
}

export const env = {
  clerkPublishableKey: required(
    "VITE_CLERK_PUBLISHABLE_KEY",
    import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
  ),
};
