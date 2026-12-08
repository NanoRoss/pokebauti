# PokeBauti

Pokédex para Bauti. No hace falta saber leer: se toca la imagen y el nombre se escucha en español.

## Abrirla

Hacé doble clic en `index.html`, o desde esta carpeta corré:

```bash
python3 -m http.server 8080
```

y abrí http://localhost:8080 en Safari o Chrome.

En el iPad, lo mejor es abrirla con Safari y agregarla a la pantalla de inicio:

1. Tocá el botón Compartir.
2. Elegí **Agregar a inicio**.
3. Se abre a pantalla completa, como una aplicación.

## Si no se escucha

El sonido está siempre prendido. No hay un botón para apagarlo: el amarillo de abajo repite lo último que se escuchó.

Los audios ya vienen grabados, en español de Argentina. Si igual no suena, mirá la llave de silencio del costado del iPad. Con esa llave en silencio, el iPad no deja sonar a ninguna página.

## Datos e imágenes

Los 1025 Pokémon (generaciones 1 a 9), los nombres en español, los tipos, las evoluciones y las ilustraciones ya están en el proyecto. Se puede usar sin internet.

Las ilustraciones son las oficiales de [PokeAPI sprites](https://github.com/PokeAPI/sprites) (`official-artwork`). Los tipos son los actuales (por ejemplo Clefairy es Hada y Magnemite es Eléctrico/Acero). «Gana a» son los tipos a los que le pega fuerte, y «Pierde con» los que le pegan fuerte a él.

Para volver a generar todo hace falta internet y Node 18 o más nuevo:

```bash
node scripts/build-data.mjs
node scripts/verify-data.mjs
python3 scripts/build-audio.py
```

## Fuentes

El título usa Lilita One, las palabras Fredoka y los números Press Start 2P. Son gratuitas (SIL Open Font License) y están en `fonts/`.

Pokémon es una marca de Nintendo, Game Freak y Creatures. Esto es un proyecto personal, no es oficial.
