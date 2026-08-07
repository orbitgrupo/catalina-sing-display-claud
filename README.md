# Catalina Sing Display

Aquí tienes una propuesta completa de prompts y estructura para tu sistema de cartelería digital, "CatalinaSing".

Este sistema requiere dos interfaces de usuario principales: un Dashboard de Administración (web/desktop) y un Reproductor de TV (que se ejecuta en la TV).

He estructurado la respuesta en tres partes: una visión general del flujo, el prompt para la interfaz del Dashboard de Administración y el prompt para la interfaz del Reproductor de TV.

Visión General del Sistema "CatalinaSing"

Dashboard de Administración (Web/Desktop): Donde diseñas, programas y configuras cómo se verán los anuncios. Permite crear "Layouts" (plantillas de pantalla), "Playlists" y configurar las "Letras Interactivas" (mensajes dinámicos que se superponen).

Reproductor de TV (Android TV / Fire Stick / Navegador de Smart TV): Una aplicación de pantalla completa que se conecta al Dashboard, descarga el contenido y lo reproduce en bucle según lo programado, respetando la disposición de la pantalla elegida.

Parte 1: Prompt para el Dashboard de Administración (Diseño y Configuración)

Este prompt generará una vista detallada del panel de control donde el usuario diseña la experiencia.

Prompt del generador de imágenes (UI de Administración):

Estilo: Moderno panel de control de administración web (SaaS), limpio, con un tema oscuro/claro y un diseño centrado en el flujo de trabajo. Paleta de colores profesionales con toques de acento en azul y naranja.

Elementos de la UI:

Barra lateral izquierda: Menú con iconos para: "Inicio", "Pantallas (TVs)", "Anuncios (Media)", "Playlists", "Layouts (Plantillas)", "Letras Interactivas" y "Configuración". En la parte superior, el logotipo y texto claros: "CatalinaSing - Admin Panel".

Área principal de trabajo: Una sección grande para "Constructor de Layouts" (Diseño de pantalla).

Sección de Selección de Layout (Arriba): Miniaturas seleccionables que muestran:

"Pantalla Completa" (Una zona de vídeo/imagen).

"Lado a Lado (50/50)" (Inspirado en la estructura de image_0.png, con dos zonas verticales).

"Zona Principal + Sidebar" (Zona de contenido grande y una barra lateral para texto).

"Grid de 4 Zonas" (Cuatro cuadrantes).

Sección de Edición de Layout (Centro): Una representación visual grande de la pantalla de TV. Esta representación debe tener una zona de contenido vacía (o con un marcador de posición de 'Añadir Medio') y una zona de texto adyacente, similar al diseño limpio de image_0.png. El usuario está configurando esta zona de texto.

Panel de Control de Texto e Interactividad (Derecha): Un panel lateral desplegable para configurar la zona de texto activa:

Fuente: Menú desplegable de tipos de letra.

Color y Tamaño: Selectores de color y barras deslizantes.

Animación de Entrada: Opciones como 'Desplazamiento lento', 'Fundido', 'Máquina de escribir'.

Opciones de 'Letras Interactivas' (Dinámicas): Checkboxes y campos para configurar fuentes de datos externas, como:

"Mostrar Temperatura Local" (con un campo de ubicación).

"Mostrar Reloj/Fecha".

"Mostrar Título del Anuncio actual".

"Mostrar Mensaje Programado (ticker)".

Pie de página del área de trabajo: Botones de "Previsualizar en TV" y "Guardar y Publicar".

Parte 2: Prompt para el Reproductor de TV (Salida Final)

Este prompt generará el resultado que se ve en la televisión, que es el objetivo final. Este diseño debe ser una versión en vivo y en pantalla completa de lo que se configuró en el administrador, con el contenido real reproduciéndose.

Prompt del generador de imágenes (Interfaz del Reproductor de TV):

Estilo: Un render de foto-realista de una TV de pantalla plana moderna y delgada de 65 pulgadas colgada en una pared de una sala de espera limpia y profesional. El render se centra en la TV.

Elementos de la pantalla de la TV (El Reproductor):

La pantalla de la TV debe tener una relación de aspecto de 16:9 y reproducir contenido a pantalla completa (sin barras de administrador).

La disposición de la pantalla debe ser el Layout de "Zona Principal + Sidebar" configurado anteriormente (una versión limpia y profesional de image_0.png).

Zona Principal (Derecha, 60%): Reproduce una imagen o vídeo de alta calidad (p. ej., un vídeo de un producto de alta gama, como un reloj o un tratamiento estético), similar en tono a la imagen de primer plano de la gota en image_0.png, pero como un vídeo en movimiento.

Zona de Texto y Marca (Izquierda, 40%): Esta zona tiene un fondo limpio y texturizado. Presenta:

Logotipo: En la parte superior, el logotipo de la marca de publicidad y el nombre de la plataforma: "CatalinaSing | [Nombre del Cliente de Anuncios]".

Título: Un título grande y audaz: "[Nombre del Producto o Servicio]".

Descripción: Un texto de descripción más pequeño, similar al diseño tipográfico limpio de image_0.png.

Opciones de Letras Interactivas (Ejemplo): En la parte inferior de la zona de texto, un campo de información en vivo que muestra: "MIAMI - 24°C | 10:15 AM". Esto demuestra que la información dinámica está activada.

Superposición Opcional (Ticker): En el borde inferior de toda la pantalla de la TV, un 'ticker' (cinta de texto) de desplazamiento lento con un mensaje interactivo: "[MENSAJE EN VIVO]: Promoción especial válida hasta las 5:00 PM de hoy. Pregunte en recepción."

## Desarrollo local

Necesitás Node.js (o Bun) instalado.

```sh
git clone <url-de-tu-repositorio>
cd catalina-sing-display
bun install       # o: npm install
bun run dev       # o: npm run dev
```

## Compilar y correr en tu propio servidor

La configuración (playlist, letras dinámicas, layout, etc.) se guarda en un
archivo en disco del servidor (`data/catalinasing-config.json`), no en el
navegador — así todas las TVs de la red reciben la misma configuración sin
depender de quién la publicó.

```sh
bun run build     # o: npm run build
node .output/server/index.mjs
```

Por defecto el servidor escucha en el puerto 3000 en todas las interfaces de
red. Abrí `http://<ip-del-servidor>:3000/` para el panel de administración y
`http://<ip-del-servidor>:3000/player` en cada TV.

Para dejarlo corriendo de forma permanente, usá un gestor de procesos como
`pm2` o un servicio `systemd` que ejecute ese mismo comando.
