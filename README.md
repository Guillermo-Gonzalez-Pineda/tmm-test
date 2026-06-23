# TMM · Banco de preguntas tipo test

Portal estático (HTML + CSS + JS, sin dependencias) para practicar preguntas
tipo test de **Teoría de Máquinas y Mecanismos**. Pensado para alojarse gratis
en **GitHub Pages**.

---

## 1. Estructura de carpetas

```
tmm-portal/
├── index.html              ← la página
├── css/
│   └── styles.css           ← todo el estilo
├── js/
│   └── app.js               ← toda la lógica (carga, filtros, corrección)
├── data/
│   └── preguntas.json       ← EL BANCO DE PREGUNTAS (lo editas tú)
├── images/
│   ├── 2526-01.png          ← figura de la pregunta con id "2526-01"
│   ├── 2526-02.png
│   └── …                    ← una imagen por pregunta (opcional)
└── README.md
```

Solo hay **tres ficheros de código** (html / css / js) y **un fichero de datos**
(`preguntas.json`). Para añadir contenido casi siempre tocarás solo el JSON y la
carpeta `images/`.

---

## 2. Cómo funcionan las imágenes  ← (esto es lo que preguntabas)

La convención es simple: **cada imagen se llama igual que el `id` de su pregunta**.

- La pregunta con `"id": "p1-04"` busca automáticamente `images/p1-04.png`.
- Si ese archivo existe → se muestra. Si no existe → el hueco de la figura se
  oculta solo (no hay que tocar nada).

Es decir, tu flujo para añadir una figura es:

1. Recortas la figura del PDF (a tu manera).
2. La guardas en `images/` con el nombre del id, p. ej. `images/p1-04.png`.
3. Listo. No hay que editar el JSON.

> ¿Y si una imagen está en otro sitio o con otro nombre? Pon la ruta en el campo
> `"imagen"` de esa pregunta (ver abajo) y esa ruta manda sobre la convención.

Formato recomendado: **PNG**, ancho ≤ 760 px (la web ya lo escala). Las 10 figuras
del examen 2025-2026 vienen incluidas como ejemplo (`images/2526-01.png` … `2526-10.png`).

---

## 3. Cómo añadir o editar preguntas

Edita `data/preguntas.json`. Cada pregunta es un objeto con esta forma:

```json
{
  "id": "p1-04",
  "fuente": "Prueba 1 (2025-2026)",
  "tema": 2,
  "dificultad": "media",
  "imagen": null,
  "enunciado": "Texto del enunciado…",
  "opciones": [
    { "id": "a", "texto": "Primera opción" },
    { "id": "b", "texto": "Segunda opción" },
    { "id": "c", "texto": "Tercera opción" }
  ],
  "correcta": "a",
  "explicacion": "Por qué la respuesta correcta es la a…",
  "tags": ["Grashof", "tipos"]
}
```

| Campo         | Qué es                                                                 |
|---------------|------------------------------------------------------------------------|
| `id`          | Identificador único. **También es el nombre del archivo de imagen.**   |
| `fuente`      | De dónde sale (aparece como filtro). Texto libre.                      |
| `tema`        | Número de tema (0–9). Ver la tabla de temas en `meta.temas` del JSON.  |
| `dificultad`  | `"facil"`, `"media"` o `"dificil"`.                                    |
| `imagen`      | `null` para usar la convención `images/<id>.png`, o una ruta concreta. |
| `enunciado`   | El texto de la pregunta.                                               |
| `opciones`    | Lista de `{ "id": "a/b/c", "texto": "…" }`.                            |
| `correcta`    | El `id` de la opción correcta.                                         |
| `explicacion` | Se muestra al responder. Recomendado para estudiar.                    |
| `tags`        | Etiquetas libres (de momento informativas).                           |

Sugerencia de convención de `id`:
- `2526-07` → examen teoría 2025-2026, pregunta 7
- `p1-04`   → Prueba 1, pregunta 4
- `2324-02` → examen 2023-2024, pregunta 2

Tras editar, valida que el JSON no tiene errores de sintaxis (una coma de más
rompe la carga). Puedes pegarlo en cualquier validador JSON, o ejecutar:

```bash
python3 -c "import json; json.load(open('data/preguntas.json', encoding='utf-8')); print('OK')"
```

---

## 4. Probar en local

El navegador **no** carga el JSON si abres `index.html` con doble clic
(`file://`). Levanta un servidor mínimo:

```bash
cd tmm-portal
python3 -m http.server 8000
# abre http://localhost:8000
```

---

## 5. Publicar en GitHub Pages

1. Crea un repositorio y sube el contenido de `tmm-portal/` a la raíz.
2. En el repo: **Settings → Pages**.
3. *Source*: `Deploy from a branch`, rama `main`, carpeta `/ (root)`.
4. Espera 1–2 min. Tu portal estará en
   `https://TU-USUARIO.github.io/TU-REPO/`.

(No hace falta compilar nada: es 100 % estático.)

---

## 6. Estado actual y siguientes pasos

- **47 preguntas** cargadas (examen 2025-2026, Prueba 1, Prueba 2 y una
  selección de años anteriores con respuesta verificada).
- **10 preguntas con figura** (las del examen 2025-2026) como ejemplo.
- Las demás muestran solo texto hasta que añadas su imagen en `images/`.

Ideas para más adelante:
- Completar las figuras del resto de preguntas.
- Modo "examen" (sin corrección hasta el final + nota).
- Generar preguntas nuevas a partir de las existentes.
```
