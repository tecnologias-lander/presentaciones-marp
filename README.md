# Diseño de diapositivas con Marp bajo la sintaxis de Markdown
[Marp](`https://marp.app/#get-started`) trabaja sobre la arquitectura de [MarpCore](`https://github.com/marp-team/marp-core`) que a su vez amplía las capacidades del framework [Marpit](`https://marpit.marp.app/`) - `https://github.com/marp-team/marpit`.

## Usos en:
1. Como extensión de Visual Studio Code (`https://marketplace.visualstudio.com/items?itemName=marp-team.marp-vscode`).

2. Mediante CLI:
   Requisitos previos: `node > v18`.

   Instalar una vez: global (`npm install -g @marp-team/marp-cli`) o local (`npm i -D @marp-team/marp-cli`)
   [Marp CLI GitHub](https://github.com/marp-team/marp-cli)

## [Sintaxis:](`https://marpit.marp.app/markdown`)
```markdown
---
marp: true
paginate: true

---
# Título diapositiva 1
Contenido

---
# Título diapositiva 2
Contenido
```

> 💡 Cada diapositiva es generado después de colocar `---`.


## Plantilla Marp
### Creación inicial de archivos
Esta estructura solo se crea una sola vez y será la que nos permita ejecutar los comandos de exportación `npm run build` o `node tools/build.mjs carpeta-tema`.

```text
presentaciones/
├── tools/
│   ├── build.mjs       # construye todas las carpetas
│   └── deck.css        # tema (audiencia + estudio)
│   ├── filtra.mjs      # filtro por modo
├── .vscode/settings.json
├── .gitignore
├── package.json
├── README.md
```

### Creación de la estructura del tema (as)
#### Estructura que se crea por cada tema.

```text
presentaciones/
├── tema-01/deck.md        <- cada estudio, en una carpeta + un archivo
├── tema-02/deck.md        <- otro estudio, en otra carpeta + un archivo
│   ├── partes/            <- si quisieramos estructurar los subtemas fuera de deck.md
│      ├── sub-tema-1.md   <- cada subtema, un archivo
│      ├── sub-tema-2.md   <- otro subtema, otro archivo
│      ├── sub-tema-n.md
├── tema-n/deck.md
```

> 💡 carpeta `partes` solo se crea si quisieramos que algún contenido que se encuentra dentro de `deck.md` este en un archivo separado. Para insertar ese contenido de `partes`, `deck.md` deberá instanciar el contenido haciendo uso de `<!-- include: partes/ejercicio.md -->`.

#### Por cada tema, tres niveles de separación:

1. Diapositiva completa (solo estudio):
   ```markdown
    <!-- _solo: estudio -->
    <!-- _class: estudio -->
   ```

2. Fragmento dentro de una diapositiva (la diapositiva sale en las dos versiones):
   ```markdown
       <!-- estudio --> Mi contenido que no verá la audiencia <!-- /estudio -->
       <!-- audiencia --> Mi contenido que verá el ponente y la audiencia <!-- /audiencia -->
   ```

3. Archivo aparte, insertado dentro de `presentaciones/tema-n/deck.md`, en la posición donde se indique:
   ```markdown
    <!-- include: partes/sub-tema-n.md -->
   ```markdown

   > ⚠️ El contenido del archivo `presentaciones/tema-n/partes/sub-tema-n.md` NO debe llevar frontmatter (sintaxis marp).

> 💡 Notas del ponente: cualquier comentario HTML que no sea una directiva; se exportan al panel de notas del PPTX y a la vista de presentador del HTML.

### Contenido de los archivos para un tema-n

- Ejemplo para `deck.md`:

```markdown
---
marp: true
theme: deck
paginate: true
size: 16:9

---
# Diapositiva 1: Ponente + Audiencia
Presentación de hoy.

<!--
Nota 1 solo la verá el ponente.
-->

---
<!-- _solo: estudio -->
<!-- _class: estudio -->

# Diapositiva 2: Solo Ponente

- Esperar a que se sienten antes de empezar.

<!--
Nota 2 solo la verá el ponente.
-->

---
## Diapositiva 3: Ponente + Audiencia
El desorden de un sistema aislado nunca disminuye.

<!-- estudio -->
Contenido sola para ponente:
> **Bajar el tono aquí y esperar tres segundos.**
<!-- /estudio -->

<!-- audiencia -->
Contenido sola para audiencia:
- La energía útil se degrada
<!-- /audiencia -->

<!--
Nota 3 solo la verá el ponente.
-->

---
<!-- include: partes/ejercicio.md -->
```

- Ejemplo para `sub-tema-n.md`; no usar en su contenido frontmatter: `--- marp: true`:

```markdown
## Diapositiva 4: Ponente + Audiencia
Contenido para ponente + audiencia.

<!-- estudio -->
> **Contenido sola para ponente**
<!-- /estudio -->

<!-- audiencia -->
> **Contenido sola para audiencia**
<!-- /estudio -->

<!--
Nota 4 solo la verá el ponente.
-->
```

### Exportación del tema (as)
Dos maneras de exportar:

1. Para todos los temas que se encuentren dentro de `presentaciones`:
```bash
cd ~/presentaciones
npm run build
```

2. Para un solo tema que se encuentra dentro de `presentaciones`:
```bash
cd ~/presentaciones
node tools/build.mjs tema-n
```

> El uso de ambos comandos hará que `build.mjs` (`presentaciones/tools/build.mjs`) generare en cada tema, dos archivos más llamados `.audiencia.md` y `.estudio.md` que servirán para reflejar el resultado real de las exportaciones de `audiencia` y `estudio` que se encuentran unidas dentro de `deck.md` y que están marcadas por la directiva `<!-- _solo: estudio -->` y los comentarios `<!-- estudio --> <!-- /estudio -->` y `<!-- audiencia --> <!-- /audiencia -->`.

> Aplicar:
> - `<!-- _solo: estudio -->` (inmediatamente después de `---`) cuando queremos que el contenido de toda la diapositiva sea solo para el ponente y no para la audiencia ya que al no usarlo, la audiencia también verá el contenido del ponente cuando haghamos la exportación.
> - `<!-- estudio --> Mi contenido <!-- /estudio -->` y/o `<!-- audiencia --> Mi contenido <!-- /audiencia -->` en cualquier parte de las diapositivas (no necesariamente inmediatamente después de `---`) inclusive puede ir dentro del contenido de `presentaciones/tema-n/partes/sub-tema-n.md`

Tabla comparativa:

|                                          | `<!-- _solo: estudio -->`   | `<!-- estudio -->` y/o  `<!-- audiencia -->` |
| ---------------------------------------- | --------------------------- | -------------------------------------------- |
| Qué es para Marp                         | Directiva local (YAML)      | Comentario → nota                            |
| Quién la interpreta                      | El motor o mi preprocesador | Solo el preprocesador                        |
| Unidad que controla                      | La diapositiva entera       | Un fragmento dentro de la diapositiva        |
| Dónde debe ir                            | Inicio de la diapositiva    | Donde quieras, incluso a mitad de párrafo    |
| Se puede repetir en la misma diapositiva | No tiene sentido            | Sí, varios bloques                           |
| Si falta el cierre                       | No aplica                   | El contenido se queda en la versión pública  |
| Aparece en la vista de presentador       | No                          | Sí, si el preprocesador no la quita          |

## Salidas de archivos que genera la exportación:
Por cada tema (carpeta) se generan dentro de `presentaciones/build/`:

- Audiencia:

    * `presentaciones/dist/<carpeta>/audiencia.pdf`: sin fragmentos ni diapositivas de estudio.
    * `presentaciones/dist/<carpeta>/audiencia.html`: idem, con vista de presentador.
    * `presentaciones/dist/<carpeta>/audiencia.pptx`: idem, con notas del ponente.

- Ponente:

    * `presentaciones/dist/<carpeta>/estudio.pdf`: todo.
    * `presentaciones/dist/<carpeta>/estudio.html`: todo, con vista de presentador y notas.
    * `presentaciones/dist/<carpeta>/estudio.pptx`: todo, con notas del ponente.
    * `presentaciones/dist/<carpeta>/estudio-notas.txt`: solo notas (texto plano).

> 💡 En los `.html`, pulsar la tecla `P` abre la vista de presentador.
>
> ⚠️ NO usar `--pptx-editable` en el CLI de `presentaciones/tools/build.mjs`: descarta las notas del ponente.
