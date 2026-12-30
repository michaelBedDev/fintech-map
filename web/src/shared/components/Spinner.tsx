export function Spinner() {
  return (
    <div
      role='status'
      aria-label='Cargando'
      className='h-12 w-12 animate-spin rounded-full border-4 border-muted-foreground/25 border-t-primary'
    />
  );
}
