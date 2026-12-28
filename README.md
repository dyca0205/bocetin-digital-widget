# BOCETIN DIGITAL

Sitio completo de Bocetin Digital: inicio, tienda de productos digitales, widgets y panel de administración. Incluye BOCETIN DIGITAL WIDGET, la plataforma para crear widgets interactivos (Raspa Raspa, Heart Locket y Countdown) y pegarlos en invitaciones digitales de Canva.

- **Next.js 16 + React 19 + TypeScript + Tailwind CSS 4**
- **HTML Canvas** para el raspado real (mouse y táctil)
- **Three.js / React Three Fiber** para el medallón 3D
- **Supabase**: cuentas, base de datos con seguridad por fila (RLS) y almacenamiento de fotos
- **Vercel**: alojamiento HTTPS

Sin variables de Supabase la app funciona en **modo local** (todo se guarda en el navegador), útil para probar.

## Estructura

```
src/app/(site)/        Inicio, Todos los widgets, Mis widgets, Ayuda para Canva, Entrar, Editor
src/app/(site)/productos  Tienda y ficha de cada producto
src/app/(site)/admin      Panel: productos, precios, enlaces de pago, archivos, textos y contacto
src/app/(site)/cursos     Cursos (productos de tipo "clase")
src/proxy.ts              Contraseña para crear y editar widgets (/w/… y /api/oembed quedan abiertos)
src/lib/site.ts           Catálogo y textos iniciales
src/lib/siteStore.ts      Datos del panel (Supabase o modo local)
supabase/sitio.sql        Productos, textos, archivos privados y permisos de administración
src/app/w/[id]/        Página pública del widget (solo el widget, apta para iframes)
src/app/api/oembed/    Punto oEmbed para Iframely / Canva
src/widgets/scratch/   Raspa Raspa (canvas, 12 metales, 6 texturas)
src/widgets/locket/    Heart Locket (Three.js)
src/widgets/countdown/ Countdown (10 estilos, zonas horarias)
src/components/editor/ Editor con deshacer/rehacer, guardar, duplicar, móvil/escritorio
src/lib/store.ts       Acceso a datos (Supabase o modo local)
supabase/schema.sql    Tablas, políticas RLS, función pública y bucket de fotos
preview/               Compilación de vista previa en una sola página (npm run build:preview)
```

## Despliegue (planes gratuitos)

### 1. Supabase
1. Crea una cuenta en https://supabase.com y un proyecto nuevo (región São Paulo o la más cercana).
2. Abre **SQL Editor → New query**, pega todo `supabase/schema.sql` y pulsa **Run**.
   Después haz lo mismo con `supabase/sitio.sql`. Su último paso te da permiso de administración: crea tu cuenta en la web, pon tu correo en esas líneas y ejecútalas.
3. En **Authentication → Sign In / Providers → Email** deja activado el correo. (Opcional: desactiva “Confirm email” para pruebas rápidas.)
4. En **Project Settings → API** copia **Project URL** y la clave **anon public**.

### 2. GitHub
Sube esta carpeta a un repositorio (privado está bien).

### 3. Vercel
1. Crea una cuenta en https://vercel.com con tu GitHub y pulsa **Add New → Project**, elige el repositorio.
2. En **Environment Variables** añade:
   - `NEXT_PUBLIC_SUPABASE_URL` = Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon public key
   - `NEXT_PUBLIC_SITE_URL` = la dirección final, por ejemplo `https://bocetin.vercel.app`
3. Pulsa **Deploy**. Obtendrás la dirección pública.
4. Vuelve a Supabase → **Authentication → URL Configuration**: pon esa dirección en **Site URL** y añade `https://TU-DOMINIO/**` en **Redirect URLs**.

La clave `anon` es pública por diseño: la protección la hacen las políticas RLS. No pongas nunca la `service_role` en Vercel ni en el código.

## Canva: cómo funciona y qué hay que verificar

Canva convierte enlaces en elementos incrustados mediante **Iframely**. Cada `/w/<id>` publica:

- `<link rel="alternate" type="application/json+oembed" …>` → `/api/oembed` (tipo `rich`, con iframe, CORS `*`)
- `<link rel="iframely app" … media="aspect-ratio: W/H; max-width: W">`
- `Content-Security-Policy: frame-ancestors *` (se permite en iframes); el resto del sitio usa `X-Frame-Options: SAMEORIGIN`
- Widget autosuficiente: funciona dentro de iframes aislados (sin cookies ni `localStorage`) y con eventos táctiles

**Requisito real:** Iframely revisa y aprueba los dominios nuevos antes de mostrar su contenido interactivo
(https://iframely.com/docs/publish). Recomendado: usar un dominio propio (p. ej. `widgets.tudominio.com` en Vercel → Domains) y enviar la solicitud a Iframely con un widget publicado de ejemplo.

**Prueba mínima recomendada** (antes de nada):
1. Despliega, crea un Raspa Raspa y pulsa **COPIAR ENLACE PARA CANVA**.
2. En Canva: **Apps → Embed** → pega el enlace → Enter.
3. Publica el diseño como **sitio web** y prueba raspar desde el móvil.
4. Si Canva muestra solo una tarjeta de enlace, el dominio aún no está aprobado por Iframely. Mientras tanto, usa un botón/enlace en Canva que abra el widget.

## Desarrollo local

```bash
npm install
cp .env.example .env.local   # opcional: sin Supabase funciona en modo local
npm run dev                  # http://localhost:3000
npm run build                # compilación de producción
npm run build:preview        # vista previa en un solo HTML (preview/dist/index.html)
```
