# Lastre

Cuaderno de entrenamiento con lastre y comida para gente que trabaja de 8 a 16. Es una app web que se instala en el móvil.

- **Hoy:** la sesión del día, el registro de series ("+20 × 5"), las cargas de la semana, el temporizador de descanso, las casillas de comida, el menú del día y el guion de contenido.
- **Chat:** el asistente con IA (Gemini). Lee tus datos y cambia el menú, las recetas, las sesiones, las cargas, la ficha y las tareas. Se le puede hablar por voz con el micrófono del navegador.
- **Ruta:** las 12 semanas de la fase 1 con tareas y métricas.
- **Equipo:** los informes de los agentes automáticos.
- **Cocina:** la lista de la compra con casillas y el recetario.
- **Yo:** gráficas de progreso, la ficha y las fotos privadas.

## Cómo está hecha

| Pieza | Servicio | Coste |
|---|---|---|
| Web y funciones del servidor (`api/`) | Vercel | Plan Hobby gratuito (uso personal) |
| Login, base de datos, tiempo real y fotos | Supabase | Plan gratuito |
| IA del asistente y de los agentes | API de Gemini (Google AI Studio) | Nivel gratuito |
| Voz | El propio navegador (Web Speech API) | Gratis |

Cada usuario tiene sus datos en la tabla `docs`, con seguridad a nivel de fila: nadie ve los datos de otro. Las fotos van en una carpeta privada por usuario.

## Puesta en marcha (unos 15 minutos)

### 1. Supabase
1. Crea un proyecto en https://supabase.com (región: Europa).
2. Ve a **SQL Editor**, pega el contenido de `supabase/schema.sql` y pulsa **Run**.
3. En **Project Settings → API** copia la **Project URL**, la clave **anon public** y la clave **service_role**. Esta última es secreta: no la compartas.
4. Opcional, para entrar sin confirmar el email: **Authentication → Sign In / Providers → Email** y desactiva **Confirm email**.

### 2. Gemini
1. Entra en https://aistudio.google.com y pulsa **Get API key → Create API key**.
2. En el nivel gratuito, Google puede usar lo que envías para mejorar sus productos. Para una app que vas a vender, activa la facturación en Google Cloud: así ese uso deja de aplicarse y los límites suben.

### 3. Vercel
1. En https://vercel.com, pulsa **Add New → Project** e importa este repositorio. Vercel detecta Vite solo.
2. En **Environment Variables** añade:
   - `VITE_SUPABASE_URL`: la Project URL
   - `VITE_SUPABASE_ANON_KEY`: la clave anon public
   - `SUPABASE_SERVICE_ROLE_KEY`: la clave service_role
   - `GEMINI_API_KEY`: la clave de Gemini
   - `CRON_SECRET`: una frase larga que te inventes
   - `ADMIN_EMAILS`: tu email (el administrador; si son varios, separados por comas)
   - Opcional: `LIMITE_CHAT_DIARIO` (mensajes al chat por persona y día; 60 por defecto)
3. Pulsa **Deploy**.

### 4. En el móvil
Abre la dirección que te da Vercel, crea tu cuenta y:
- **iPhone (Safari):** Compartir → **Añadir a pantalla de inicio**.
- **Android (Chrome):** menú ⋮ → **Instalar aplicación**.

## Fase de prueba con amigos

- **Solo se entra con invitación.** Para crear cuenta hace falta un código. El primero, `FUNDADOR`, es para tu propia cuenta y lo crea el archivo `supabase/schema.sql`.
- **Para invitar a alguien:** pestaña **Yo → Fase de prueba → Invitar a un amigo**. Pones para quién es y la app te da el código junto con un mensaje listo para mandar por WhatsApp. Cada código sirve para una sola cuenta.
- **El gasto en IA** se apunta por persona y día (tabla `uso_ia`): mensajes al chat, llamadas de los agentes y tokens. En el panel ves el coste aproximado de cada amigo en los últimos 30 días.
- **El límite diario** del chat es de 60 mensajes por persona, para que nadie se dispare. Se cambia con `LIMITE_CHAT_DIARIO`.
- **Opiniones:** todos tienen en **Yo** un cuadro "¿Qué mejorarías?". Las lees en tu panel.
- **Cada amigo empieza con una entrevista.** Al entrar por primera vez, el asistente le pregunta poco a poco por su objetivo, su edad y medidas, su salud y lesiones, su experiencia y marcas, qué días y cuánto tiempo puede entrenar, sus otros deportes, dónde entrena y con qué material, y su comida: alergias, lo que no come, gustos, horarios, tiempo de cocina y presupuesto. También por su sueño y su estrés. Va guardando las respuestas en su ficha, le enseña un resumen y, cuando lo aprueba, le crea sus 7 días de entreno, 2-3 recetas a su gusto y el menú de la semana. Hasta entonces los agentes automáticos no trabajan para esa persona.
- **Seguridad en la entrevista:** con menos de 18 años no se crea plan; si hay un problema de salud serio, le recomienda ir al médico y hace un plan suave; y si hay señales de problemas con la comida, no pone déficit y le recomienda un profesional.
- **Lo que ve cada uno:** tus amigos ven Hoy, Chat, Equipo (rendimiento, comidas y resumen diario), Cocina y Yo. La Ruta y los agentes de contenido y negocio solo los ven los administradores, porque son de tu proyecto de creador.
- **Precio de la IA:** el coste se calcula con 0,30 $ por millón de tokens de entrada y 2,50 $ por millón de salida. Si Google cambia los precios, ajústalo con `PRECIO_ENTRADA_M` y `PRECIO_SALIDA_M`.

## Agentes automáticos
Vercel llama a `/api/cron` una vez al día, hacia las 6:30 en hora peninsular (5:30 UTC). El plan gratuito puede retrasarlo hasta una hora.

| Cuándo | Agente | Qué escribe |
|---|---|---|
| Lunes a sábado | Jefe de proyecto | Resumen del día |
| Lunes | Analista de rendimiento | Informe y cargas de la semana (salen en Hoy) |
| Lunes | Productor de contenido | Guiones de la semana (salen en Hoy) |
| Sábado | Planificador de comidas | Menú, recetas nuevas y lista de la compra |
| Día 1 del mes | Analista de negocio | Informe mensual |

Para lanzar uno a mano y probarlo:

```bash
curl -H "Authorization: Bearer TU_CRON_SECRET" "https://TU-APP.vercel.app/api/cron?agente=director"
```

Los agentes solo trabajan para las cuentas que han guardado su ficha en la pestaña **Yo**.

## Desarrollo en local
```bash
npm install
cp .env.example .env.local   # y rellénalo
npx vercel dev               # web + funciones de api/
```

## Antes de vender la app
- El plan Hobby de Vercel es solo para uso personal y no comercial. Para vender, pasa a Vercel Pro.
- Activa la facturación de Gemini (ver el paso 2).
- Revisa los textos con un abogado o con el COLEF de tu comunidad. En Navarra, "entrenador personal" y "preparador físico" están reservados a titulados (Ley Foral 18/2019). La app acompaña al usuario con su propio plan; no lo entrena.
- Añade aviso legal, política de privacidad y condiciones de uso. Hay datos de salud (peso y fotos), y el RGPD los trata como datos sensibles.
