import { PageHeader } from '@/components/layout/PageHeader'
import { site } from '@/config/site'
import { useDocumentMeta } from '@/lib/useDocumentMeta'

export default function PrivacyPage() {
  useDocumentMeta({
    title: 'Privacidad',
    description:
      'Cómo trata Idexatools tus archivos y datos: procesamiento local, qué se guarda y excepciones.',
    path: '/privacy',
  })
  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader
        title="Privacidad"
        description="Cómo funciona Idexatools con tus archivos y datos, explicado sin letra pequeña."
      />
      <div className="text-muted-foreground [&_h2]:text-foreground [&_strong]:text-foreground space-y-8 text-[15px] leading-relaxed [&_h2]:mb-2 [&_h2]:text-base [&_h2]:font-semibold [&_strong]:font-medium [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        <section>
          <h2>Tus archivos se procesan en tu navegador</h2>
          <p>
            Las herramientas disponibles funcionan con las APIs del propio navegador (File API,
            Canvas, Web Crypto…). Cuando seleccionas o arrastras un archivo, se lee en la memoria de
            tu dispositivo y <strong>no se envía a ningún servidor de Idexatools</strong>. Universal
            Drop solo lee los primeros bytes de cada archivo para identificar su formato.
          </p>
        </section>
        <section>
          <h2>Qué se guarda en tu dispositivo</h2>
          <ul>
            <li>
              <strong>Preferencias</strong> (tema y si quieres guardar historial), en{' '}
              <code>localStorage</code>.
            </li>
            <li>
              <strong>Favoritos</strong>: la lista de herramientas marcadas, en IndexedDB.
            </li>
            <li>
              <strong>Historial</strong>: qué herramienta usaste, cuándo y cuántas veces, en
              IndexedDB. Nunca el contenido ni el nombre de tus archivos. Puedes desactivarlo o
              borrarlo en Ajustes.
            </li>
            <li>
              <strong>Datos de emisor de facturas</strong>: solo si marcas «Recordar mis datos» en
              el generador de facturas, en <code>localStorage</code>. Desmarcarlo los borra.
            </li>
          </ul>
          <p className="mt-2">No guardamos tus archivos originales ni los resultados.</p>
        </section>
        <section>
          <h2>Lo que no hacemos</h2>
          <ul>
            <li>No pedimos cuenta ni registro.</li>
            <li>No usamos analítica ni cookies de seguimiento en esta versión.</li>
            <li>No usamos inteligencia artificial en la nube para procesar tus archivos.</li>
          </ul>
        </section>
        <section>
          <h2>Excepciones y límites técnicos</h2>
          <ul>
            <li>
              Para descargar la aplicación, tu navegador se conecta al servidor que la aloja, que
              puede registrar datos técnicos de la conexión (como la dirección IP) igual que
              cualquier sitio web.
            </li>
            <li>
              Algunas herramientas descargan librerías adicionales (por ejemplo, PDF.js para los
              PDF) solo al abrirlas. Se sirven desde nuestro propio dominio y procesan los archivos
              localmente.
            </li>
            <li>
              Ninguna herramienta envía datos a servicios externos. El visor de metadatos de imagen
              ofrece un enlace opcional a OpenStreetMap para ver la ubicación GPS de una foto: solo
              se abre si lo pulsas, y entonces las coordenadas viajan a ese sitio externo.
            </li>
            <li>
              Si alguna herramienta necesitara un servicio externo, lo indicaremos claramente y te
              pediremos consentimiento antes de enviar nada. No la etiquetaremos como «procesamiento
              local».
            </li>
            <li>
              El rendimiento y los formatos admitidos dependen de tu navegador y de la memoria de tu
              dispositivo.
            </li>
          </ul>
        </section>
        <section>
          <h2>Responsable</h2>
          <p>
            Idexatools es un proyecto de{' '}
            <a
              href={site.corporateUrl}
              className="text-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              {site.owner}
            </a>
            . Este texto describe el comportamiento técnico de la aplicación y está pendiente de
            revisión legal antes del lanzamiento público.
          </p>
        </section>
      </div>
    </div>
  )
}
