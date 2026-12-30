import { createFileRoute } from "@tanstack/react-router";
import { TextPage, TextSection } from "@/app/layout/TextPage";

export const Route = createFileRoute("/about")({ component: AboutPage });

function AboutPage() {
  return (
    <TextPage title='Sobre FinXMap'>
      <TextSection title='Para la comunidad'>
        <p>
          <strong>FinXMap</strong> nació como un proyecto para la comunidad de{" "}
          <strong>X (Twitter)</strong>, todo gracias a la idea de{" "}
          <a href='https://x.com/ZenAccion' target='_blank' rel='noopener noreferrer'>
            @ZenAccion
          </a>
          .
        </p>
        <p>
          La idea es simple: poder ver en un mapa dónde están los miembros de nuestra
          comunidad, descubrir quién está cerca de ti y conectar con gente que comparte
          tus intereses.
        </p>
      </TextSection>

      <TextSection title='¿Cómo nació esto?'>
        <p>
          Todo empezó con una pregunta que seguro te has hecho alguna vez:{" "}
          <em>¿habrá alguien de mi zona en esta comunidad?</em> Pues aquí tienes la
          respuesta. Regístrate, elige tu provincia y aparecerás en el mapa.
        </p>
        <p>
          El proyecto es <strong>completamente gratuito y open source</strong>. No hay
          publicidad, no hay rastreo, no hay trampas. Solo un mapa y una comunidad.
        </p>
      </TextSection>

      <TextSection title='Créditos'>
        <p>
          Desarrollado por{" "}
          <a href='https://x.com/iammicama' target='_blank' rel='noopener noreferrer'>
            @iammicama
          </a>
          . Si tienes ideas, sugerencias o simplemente quieres saludar, mándame un DM.
          Esto lo hacemos entre todos.
        </p>
      </TextSection>
    </TextPage>
  );
}
