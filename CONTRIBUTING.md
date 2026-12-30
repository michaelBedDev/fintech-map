# Contribuir a FinXMap

Gracias por querer ayudar. Para levantar el proyecto en local, ver el
[README](README.md#desarrollo).

- **Un fallo pequeño o una errata:** abre directamente un pull request.
- **Una función nueva, una dependencia o un cambio de arquitectura:** abre antes una
  issue y lo hablamos, para que no trabajes en balde.
- **Una vulnerabilidad:** en privado, como explica [SECURITY.md](SECURITY.md).

## Antes de abrir un pull request

```bash
cd api && uv run ruff format . && uv run ruff check --fix . && uv run mypy && uv run pytest
cd web && pnpm fix && pnpm lint && pnpm typecheck && pnpm test
```

GitHub ejecuta lo mismo y tiene que estar en verde para fusionar: lo que entra en `main`
se despliega solo. Para que el formato se aplique en cada commit: `uvx pre-commit install`.

## Normas de código

El formato no se discute: lo decide la herramienta. Estas reglas las comprueba GitHub.

| | API | Web |
| --- | --- | --- |
| Formato, 88 columnas | Ruff | Biome |
| Reglas | Ruff (`api/pyproject.toml`) | Biome (`web/biome.json`) |
| Tipos | mypy, `strict` | TypeScript, `strict` |
| Complejidad máxima por función | 10 (ciclomática) | 10 (cognitiva) |
| Tests | pytest, con un Postgres de verdad | Vitest |

Una función que pasa de 10 se divide; no se sube el límite. Una regla solo se desactiva
en la línea que lo necesita y diciendo por qué.

Y estas, quien revisa:

- **Cada cosa en su capa.** La API va por capas y la web por features; el
  [README](README.md#arquitectura) dice qué puede importar cada una.
- **Lo más simple que funcione.** Nada de opciones, abstracciones ni dependencias para
  un futuro que quizá no llegue.
- **Los comentarios cuentan el porqué,** no lo que ya dice el código.
- **Idioma:** código en inglés; comentarios, textos, commits y documentación en español.
  Del dominio se conservan `provincia` y `mensaje`, que son los nombres de las tablas.
- **Tests para el comportamiento, no para la implementación.** Un fallo corregido trae
  el test que lo habría detectado.
- **`web/src/shared/ui`** son componentes de [shadcn/ui](https://ui.shadcn.com): se
  tocan lo mínimo y quedan fuera de Biome.
- **La base de datos** solo cambia con una migración de Alembic, y nunca se edita una ya
  publicada.
- **Ni claves ni datos personales** en el repositorio, tampoco en tests o capturas.

## Commits y pull requests

- Mensajes con [Conventional Commits](https://www.conventionalcommits.org/es): `feat`,
  `fix`, `refactor`, `docs`, `test`, `build` o `ci`. Por ejemplo,
  `fix(web): no perder el mensaje si falla el envío`.
- Un pull request, un cambio: pequeño se revisa antes y mejor.
- Puedes usar IA, pero respondes de lo que envías: entiéndelo, pruébalo y revísalo antes.

Al contribuir aceptas que tu código se publique con la licencia [MIT](LICENSE).
