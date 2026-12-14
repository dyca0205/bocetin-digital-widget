export const metadata = { title: "Ayuda para Canva" };

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <li className="card flex gap-5 p-6">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rosa-100 font-serif text-2xl text-borgona">{n}</span>
      <div className="space-y-2 text-sm leading-relaxed text-borgona/80">
        <h3 className="font-serif text-2xl font-semibold text-borgona">{title}</h3>
        {children}
      </div>
    </li>
  );
}

export default function CanvaHelpPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-14">
      <header className="mb-10 text-center">
        <p className="text-[11px] uppercase tracking-[0.4em] text-palo">Guía paso a paso</p>
        <h1 className="mt-2 font-serif text-5xl font-semibold">Ayuda para Canva</h1>
        <p className="mx-auto mt-3 max-w-xl text-borgona/70">Cómo llevar tu widget interactivo a una invitación digital hecha en Canva.</p>
      </header>

      <ol className="space-y-5">
        <Step n={1} title="Personaliza y guarda">
          <p>Abre el widget, ajusta colores, textos y fotos, y pulsa <strong>Guardar widget</strong>.</p>
        </Step>
        <Step n={2} title="Copia el enlace">
          <p>Pulsa <strong>COPIAR ENLACE PARA CANVA</strong>. El widget se publica y se copia una dirección como <code className="rounded bg-rosa-100 px-1.5 py-0.5">https://tu-dominio/w/xxxxxxxx-xxxx-…</code>. Ese enlace es permanente: si vuelves a editar y guardar el widget, la invitación muestra los cambios sin pegarlo de nuevo.</p>
        </Step>
        <Step n={3} title="Pégalo en Canva">
          <p>En el editor de Canva abre <strong>Apps</strong> en la barra lateral, busca <strong>Embed</strong> (Insertar), pega el enlace y pulsa <strong>Enter</strong>. Luego mueve y cambia el tamaño del elemento como cualquier otro.</p>
        </Step>
        <Step n={4} title="Publica la invitación como sitio web">
          <p>Para que tus invitados puedan raspar, abrir el medallón o ver la cuenta regresiva, comparte la invitación con <strong>Compartir → Sitio web</strong> (o en modo presentación). Un PDF o una imagen descargada no conserva la interactividad.</p>
        </Step>
      </ol>

      <section className="mt-12 space-y-4 rounded-3xl border border-rosa-200 bg-white/70 p-6 text-sm leading-relaxed text-borgona/80">
        <h2 className="font-serif text-3xl font-semibold text-borgona">Importante</h2>
        <p><strong>Canva usa el servicio Iframely</strong> para convertir un enlace en un elemento incrustado. Cada página de widget publica las etiquetas que Iframely y Canva buscan: un punto oEmbed de tipo <em>rich</em> con un iframe, la etiqueta <code>rel=&quot;iframely app&quot;</code> con la proporción del widget y permisos para mostrarse dentro de iframes de cualquier sitio.</p>
        <p>Además, Iframely revisa y aprueba los dominios nuevos antes de mostrar su contenido interactivo. Mientras el dominio de esta plataforma no esté aprobado, Canva puede mostrar el enlace como una tarjeta en lugar del widget. La persona que administra la plataforma debe solicitar la aprobación una sola vez desde <a className="underline" href="https://iframely.com/docs/publish" target="_blank" rel="noreferrer">iframely.com/docs/publish</a>.</p>
        <p><strong>Alternativa que siempre funciona:</strong> añade en Canva un botón o texto con enlace (<em>Enlace</em> → pega la URL). Al tocarlo, el widget se abre a pantalla completa.</p>
        <p><strong>Consejos:</strong> usa <em>Fondo transparente</em> para que el widget se integre con tu diseño, y deja un espacio con la misma proporción que el widget. El contenido se adapta al tamaño del recuadro.</p>
      </section>
    </div>
  );
}
