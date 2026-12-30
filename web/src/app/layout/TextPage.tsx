import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { IconLink } from "@/shared/components/IconLink";

/** Página de solo texto, con cabecera para volver al mapa. */
export function TextPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className='min-h-screen'>
      <header className='flex items-center gap-3 border-b bg-card px-6 py-3'>
        <IconLink to='/' label='Volver al mapa' icon={ArrowLeft} />
        <h1 className='text-xl font-bold tracking-tight'>{title}</h1>
      </header>
      <main className='mx-auto max-w-2xl space-y-8 px-6 py-10 text-sm leading-relaxed'>
        {children}
      </main>
    </div>
  );
}

export function TextSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className='space-y-2 [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_ul]:list-inside [&_ul]:list-disc [&_ul]:space-y-1'>
      <h2 className='text-lg font-semibold'>{title}</h2>
      {children}
    </section>
  );
}
