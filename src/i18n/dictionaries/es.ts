import type { Dictionary } from "./types"

const es: Dictionary = {
  meta: {
    homeTitle: "MyPDF — Combina, divide y convierte PDF en línea",
    description:
      "Combina, divide y convierte archivos PDF en línea. No necesitas una cuenta: sube, procesa y descarga.",
  },
  nav: {
    primaryLabel: "Principal",
    links: {
      merge: "Combinar PDF",
      split: "Dividir PDF",
      convertTo: "Convertir a PDF",
      convertFrom: "Convertir desde PDF",
    },
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    language: {
      label: "Idioma",
      en: "English",
      es: "Español",
    },
  },
  footer: {
    attribution: "— un proyecto de portafolio.",
    builtBy: "Hecho por",
    privacyLink: "Privacidad",
    termsLink: "Términos",
  },
  home: {
    hero: {
      badge: "No necesitas una cuenta",
      heading: "Combina, divide y convierte PDF en segundos",
      description:
        "MyPDF es un conjunto enfocado de utilidades de documentos: combina archivos, separa páginas y convierte hacia y desde PDF. Sube, procesa y descarga — sin registro, sin complicaciones.",
      mergeButton: "Combinar PDF",
      exploreButton: "Explorar conversiones",
    },
    toolsHeading: "Todas las herramientas en un solo lugar",
    whyHeading: "Por qué MyPDF",
    howHeading: "Cómo funciona",
    tools: {
      merge: {
        label: "Combinar PDF",
        description:
          "Combina varios archivos PDF en un solo documento ordenado.",
      },
      split: {
        label: "Dividir PDF",
        description: "Divide todo el documento en las partes que elijas.",
      },
      "convert-to": {
        label: "Convertir a PDF",
        description: "Convierte imágenes, documentos y hojas de cálculo a PDF.",
      },
      "convert-from": {
        label: "Convertir desde PDF",
        description: "Exporta el contenido de un PDF a formatos editables.",
      },
    },
    values: [
      {
        title: "Procesamiento efímero",
        description:
          "Los archivos se procesan en el servidor en cada solicitud y no se almacenan después.",
      },
      {
        title: "No necesitas una cuenta",
        description:
          "Usa cualquier herramienta al instante — sin registro ni inicio de sesión.",
      },
      {
        title: "Resultado claro, al momento",
        description: "Sube, procesa y descarga el resultado directamente.",
      },
    ],
    steps: [
      {
        title: "Elige una herramienta",
        description:
          "Selecciona combinar, dividir o una conversión en la navegación.",
      },
      {
        title: "Sube y configura",
        description:
          "Añade tu archivo y ajusta las opciones que necesite la herramienta.",
      },
      {
        title: "Descarga el resultado",
        description: "Obtén tu archivo procesado en segundos.",
      },
    ],
    cta: {
      title: "¿Listo para combinar tus PDF?",
      description:
        "Combina archivos PDF en segundos — sin necesidad de cuenta.",
      button: "Combinar PDF",
    },
    processingLocation: {
      browser: "Se procesa en tu navegador — no se sube nada.",
      server:
        "Se procesa en nuestro servidor — solo para esta solicitud, no se almacena.",
    },
    capability: {
      heading: "Qué sale de tu dispositivo",
      summary:
        "Convertir a PDF se ejecuta completamente en tu navegador; tu archivo nunca sale de tu dispositivo. Combinar, Dividir y Convertir desde PDF suben tu archivo para un procesamiento breve en memoria, que se descarta en cuanto se devuelve el resultado.",
    },
  },
  pages: {
    merge: {
      title: "Combinar PDF — Une archivos PDF en línea",
      description:
        "Combina varios archivos PDF en un solo documento. Reordena los archivos antes de unirlos y descarga el resultado.",
      h1: "Combinar PDF",
      intro: [
        "Combina varios archivos PDF en un solo documento. Añade tus archivos, ordénalos como quieras y combínalos. Tus archivos se envían a esta aplicación para su procesamiento y se descartan de inmediato después de devolver el PDF combinado — no se almacenan. Mantén esta página abierta hasta que comience la descarga; esta versión es más adecuada para archivos pequeños.",
      ],
      workspace: {
        dropzoneLabel: "Selecciona archivos PDF para combinar",
        dropzonePrompt:
          "Arrastra y suelta archivos PDF aquí, o haz clic para buscar",
        dropzoneHint: "Solo archivos PDF, hasta {size} MB cada uno.",
        mergeOrderHeading: "Orden de combinación ({count} archivo{plural})",
        moveUp: "Subir {name}",
        moveDown: "Bajar {name}",
        removeFileAria: "Eliminar {name}",
        mergeButton: "Combinar PDF",
        statusProcessing: "Combinando tus PDF…",
        statusSuccess: "Tu PDF combinado se ha descargado.",
        statusError:
          "Error al combinar. Revisa los errores a continuación e inténtalo de nuevo.",
        errorFallback:
          "No se pudieron combinar los PDF. Revisa los archivos seleccionados.",
        combinedSizeUsage: "{used} de {max} usados",
        combinedSizeExceeded:
          "Los archivos seleccionados suman {used}, por encima del límite combinado de {max}. Elimina algunos archivos para continuar.",
      },
    },
    split: {
      title: "Dividir PDF — Separa un PDF en varios archivos",
      description:
        "Divide un PDF en rangos de páginas y descarga los resultados como un archivo ZIP.",
      h1: "Dividir PDF",
      intro: [
        "Divide un solo PDF en varios archivos dividiendo todo el documento en las partes que elijas — cada parte es un rango contiguo y sin superposiciones, y juntas cubren el PDF completo desde la primera página hasta la última. Añade un PDF, marca dónde debe terminar cada parte y divídelo. Tu archivo se envía a esta aplicación para su procesamiento y se descarta de inmediato después de devolver el resultado — no se almacena. Mantén esta página abierta hasta que comience la descarga; esta versión es más adecuada para archivos pequeños.",
      ],
      workspace: {
        dropzoneLabel: "Selecciona un archivo PDF para dividir",
        dropzonePrompt:
          "Arrastra y suelta un archivo PDF aquí, o haz clic para buscar",
        dropzoneHint: "Solo archivos PDF, hasta {size} MB.",
        removeFileAria: "Eliminar {name}",
        pageRangesHeading: "Rangos de páginas",
        addRangeButton: "Añadir rango",
        addRangeDisabledHint:
          "Cada rango es de una sola página — ningún rango puede dividirse más.",
        rangeLabel: "Rango {index}",
        fromPageLabel: "Desde la página",
        toPageLabel: "Hasta la página",
        removeRangeAria: "Eliminar rango {index}",
        splitButton: "Dividir PDF",
        statusProcessing: "Dividiendo tu PDF…",
        statusSuccess:
          "Tus PDF divididos se han descargado como un archivo ZIP.",
        statusError: "Corrige los errores a continuación e inténtalo de nuevo.",
        errorFallback:
          "No se pudo dividir el PDF. Revisa el archivo seleccionado.",
        readFallback: "No se pudo leer el PDF.",
        pageCountSuffix: " · {count} página{plural}",
      },
    },
    convertTo: {
      title: "Convertir a PDF — JPG, HTML, Markdown, Word, Excel, PowerPoint",
      description:
        "Convierte imágenes JPG, HTML, Markdown, Word, Excel y PowerPoint a PDF, todo en tu navegador. No se sube nada.",
      h1: "Convertir a PDF",
      intro: [
        "Convierte imágenes JPG, HTML, Markdown, Word (.docx), Excel (.xlsx) o PowerPoint (.pptx) a PDF. Todo se procesa localmente en tu navegador — tu archivo nunca se sube. La conversión de documentos de Office es de mejor esfuerzo y no busca una fidelidad exacta con Microsoft Office o Adobe.",
      ],
      workspace: {
        convertFromLegend: "Convertir desde",
        dropzoneFileLabel: "Selecciona un archivo {label} para convertir",
        dropzoneFilePrompt:
          "Arrastra y suelta un archivo aquí, o haz clic para buscar",
        dropzoneFileHint: "Hasta {size} MB.",
        dropzoneJpegLabel: "Selecciona imágenes JPEG para convertir",
        dropzoneJpegPrompt:
          "Arrastra y suelta imágenes JPEG aquí, o haz clic para buscar",
        dropzoneJpegHint: "Hasta {size} MB cada una.",
        removeFileAria: "Eliminar {name}",
        pageSizeLabel: "Tamaño de página",
        pageSizeFit: "Ajustar a la imagen",
        pageSizeLetter: "Carta (US Letter)",
        pageSizeA4: "A4",
        pageOrderHeading: "Orden de páginas ({count} imagen{plural})",
        moveUp: "Subir {name}",
        moveDown: "Bajar {name}",
        removeImageAria: "Eliminar {name}",
        worksheetLabel: "Hoja de cálculo",
        convertButton: "Convertir a PDF",
        statusProcessing: "Convirtiendo tu archivo…",
        statusSuccess: "Tu PDF se ha descargado.",
        statusError:
          "Error en la conversión. Revisa los errores a continuación e inténtalo de nuevo.",
        errorFallback: "No se pudo convertir el archivo.",
        workbookFallback: "No se pudo leer el libro de cálculo.",
      },
    },
    privacy: {
      title: "Privacidad — MyPDF",
      description:
        "Cómo maneja MyPDF tus archivos: qué se sube, qué permanece en tu navegador y qué se registra.",
      h1: "Privacidad",
      intro:
        "Esta página describe cómo MyPDF maneja realmente tus archivos hoy. Es un resumen de producto en lenguaje sencillo, no un sustituto de revisión legal — si necesitas una política de privacidad formal para un despliegue real, hazla revisar por un abogado.",
      sections: [
        {
          heading: "Qué herramientas suben tu archivo",
          paragraphs: [
            "Convertir a PDF se ejecuta completamente en tu navegador. Tu archivo nunca se sube — se lee, se convierte y se genera un PDF descargable en tu propio dispositivo.",
            "Combinar PDF, Dividir PDF y Convertir desde PDF suben tu archivo al servidor de esta aplicación para poder procesarlo. El archivo se envía solo durante esa única solicitud.",
          ],
        },
        {
          heading: "Cómo se manejan los archivos procesados en el servidor",
          paragraphs: [
            "Los archivos subidos a Combinar, Dividir o Convertir desde PDF se mantienen en memoria solo durante la solicitud que los procesa. No se escriben en una base de datos, almacenamiento de objetos ni disco, y no se conservan intencionalmente en ningún lugar después de enviar la respuesta.",
          ],
        },
        {
          heading: "Límites configurados",
          paragraphs: [
            "Combinar acepta hasta 10 archivos, cada uno de hasta 4 MB, con la subida combinada limitada a 4 MB y cada PDF limitado a 500 páginas.",
            "Dividir acepta un PDF de hasta 4 MB y hasta 500 páginas, y hasta 50 rangos de salida por solicitud.",
            "Convertir desde PDF acepta un PDF de hasta 4 MB y hasta 100 páginas, ya que la extracción de texto y la generación de documentos consumen más recursos por página.",
            "Estos límites existen porque esta aplicación se ejecuta en funciones serverless con un tope estricto de tamaño de solicitud y un tiempo de ejecución acotado, no como una restricción arbitraria.",
          ],
        },
        {
          heading: "Qué se registra",
          paragraphs: [
            "Las operaciones procesadas en el servidor registran una entrada de diagnóstico estructurada: el tipo de operación, cuánto tardó, si tuvo éxito o falló, un código de error cuando corresponde, el tamaño en bytes de entrada y el número de páginas. Los nombres de archivo y el contenido del documento nunca se registran.",
          ],
        },
        {
          heading: "Fidelidad de la conversión de Office",
          paragraphs: [
            "Convertir desde PDF es extracción de texto de mejor esfuerzo, no una conversión fiel al diseño original — las fuentes, la posición exacta, los formularios, las anotaciones, los gráficos y las tablas complejas no se reproducen, y las páginas escaneadas o solo con imágenes no son compatibles. Las conversiones de formatos de Office en Convertir a PDF también son de mejor esfuerzo y pueden perder fidelidad de diseño o formato, o fallar con contenido no compatible.",
          ],
        },
      ],
    },
    terms: {
      title: "Términos — MyPDF",
      description:
        "Los términos prácticos de usar las herramientas de conversión de archivos de MyPDF.",
      h1: "Términos",
      intro:
        "MyPDF es un proyecto de portafolio ofrecido tal cual, sin sistema de cuentas ni garantía de nivel de servicio. Esta página es un resumen en lenguaje sencillo, no un documento legal — no sustituye una revisión legal.",
      sections: [
        {
          heading: "Sin cuenta, sin garantía",
          paragraphs: [
            "MyPDF no requiere una cuenta y no ofrece ninguna garantía de disponibilidad o corrección. Las herramientas se proporcionan tal cual; verifica los resultados importantes antes de confiar en ellos.",
          ],
        },
        {
          heading: "Tu responsabilidad sobre el contenido subido",
          paragraphs: [
            "Eres responsable de los archivos que subes a Combinar, Dividir o Convertir desde PDF, y de tener el derecho de procesarlos. No subas archivos que no tengas permiso de procesar.",
          ],
        },
        {
          heading: "Cómo se usan tus archivos",
          paragraphs: [
            "Los archivos subidos se usan únicamente para realizar la operación solicitada y se mantienen en memoria durante esa solicitud — consulta la página de Privacidad para más detalles sobre qué se conserva o registra y qué no.",
          ],
        },
        {
          heading: "Conversión de mejor esfuerzo",
          paragraphs: [
            "Las conversiones de formatos de Office (tanto hacia como desde PDF) son de mejor esfuerzo y pueden perder diseño, formato o contenido no compatible, o fallar directamente en documentos fuera del subconjunto soportado.",
          ],
        },
      ],
    },
    convertFrom: {
      title: "Convertir desde PDF — Word, PowerPoint, Excel, HTML, Markdown",
      description:
        "Convierte un PDF a Word, PowerPoint, Excel, HTML o Markdown con texto editable o estructurado de mejor esfuerzo.",
      h1: "Convertir desde PDF",
      intro: [
        "Convierte un PDF a Word (.docx), PowerPoint (.pptx), Excel (.xlsx), HTML o Markdown. Tu archivo se envía a esta aplicación para un procesamiento breve y se descarta de inmediato después de devolver el archivo convertido — no se almacena. Mantén esta página abierta hasta que comience la descarga; esta versión es más adecuada para PDF pequeños y basados en texto.",
        "Esto es una extracción de texto de mejor esfuerzo, no una conversión fiel al diseño: las fuentes, la posición exacta, los formularios, las anotaciones, los gráficos y las tablas complejas no se reproducen. No se admiten páginas escaneadas o solo con imágenes, ya que esta herramienta no realiza OCR.",
      ],
      workspace: {
        dropzoneLabel: "Selecciona un archivo PDF para convertir",
        dropzonePrompt:
          "Arrastra y suelta un archivo PDF aquí, o haz clic para buscar",
        dropzoneHint: "Solo archivos PDF, hasta {size} MB.",
        removeFileAria: "Eliminar {name}",
        convertToLegend: "Convertir a",
        convertButton: "Convertir PDF",
        statusProcessing: "Convirtiendo tu PDF…",
        statusSuccess: "Tu archivo convertido se ha descargado.",
        statusError:
          "Error en la conversión. Revisa los errores a continuación e inténtalo de nuevo.",
        errorFallback:
          "No se pudo convertir el PDF. Revisa el archivo seleccionado.",
      },
    },
  },
  converters: {
    jpeg: {
      label: "Imágenes JPG / JPEG",
      description:
        "Cada imagen se convierte en una página del PDF, escalada proporcionalmente y en el orden mostrado abajo.",
    },
    html: {
      label: "HTML",
      description:
        "Se convierte un subconjunto seguro de HTML semántico y estilos en línea. Los scripts, controladores de eventos y recursos remotos nunca se ejecutan ni se descargan.",
    },
    markdown: {
      label: "Markdown",
      description:
        "El Markdown estilo CommonMark se convierte en un documento paginado. Solo se incluyen imágenes incrustadas como URL de datos; las imágenes remotas se omiten.",
    },
    docx: {
      label: "Word (.docx)",
      description:
        "Conversión semántica de mejor esfuerzo de párrafos, encabezados, listas, tablas, enlaces e imágenes incrustadas localmente. El diseño de página, los cambios rastreados, los campos, los gráficos, SmartArt, encabezados y pies de página de Word no se conservan.",
    },
    xlsx: {
      label: "Excel (.xlsx)",
      description:
        "Renderiza una hoja de cálculo seleccionada como una tabla con encabezados repetidos. Las fórmulas muestran su último valor calculado; los gráficos, tablas dinámicas, macros y conexiones externas no se incluyen.",
    },
    pptx: {
      label: "PowerPoint (.pptx)",
      description:
        "Renderiza el texto, formas básicas, tablas e imágenes compatibles de cada diapositiva, una por página del PDF. Las animaciones, transiciones, gráficos, video, audio y SmartArt no se renderizan.",
    },
  },
  convertFromFormats: {
    docx: {
      label: "Word (.docx)",
      capability:
        "Texto editable de mejor esfuerzo: encabezados, párrafos y listas con saltos de página. La tipografía, el diseño exacto, las anotaciones, los formularios y los gráficos vectoriales no se conservan.",
    },
    pptx: {
      label: "PowerPoint (.pptx)",
      capability:
        "Texto editable de mejor esfuerzo: una diapositiva por página de origen con el texto extraído en un bloque legible. Las fuentes, gráficos, animaciones, transiciones y medios incrustados no se conservan.",
    },
    xlsx: {
      label: "Excel (.xlsx)",
      capability:
        "Texto editable de mejor esfuerzo: una hoja de cálculo por página de origen con el texto extraído como filas. No se infiere la estructura de la tabla; los gráficos, cálculos y formato no se conservan.",
    },
    html: {
      label: "HTML (.html)",
      capability:
        "Texto estructurado de mejor esfuerzo: un documento HTML autónomo y depurado con encabezados, párrafos, listas y enlaces validados. Sin scripts, iframes ni recursos remotos.",
    },
    markdown: {
      label: "Markdown (.md)",
      capability:
        "Texto estructurado de mejor esfuerzo: Markdown estilo CommonMark con encabezados, párrafos, listas y marcadores de página.",
    },
  },
  validation: {
    pdfFile: {
      empty: "El archivo está vacío.",
      tooLarge: "El archivo supera el límite de tamaño de {size} MB.",
      notPdf: "El archivo no es un PDF.",
    },
    convertFile: {
      empty: "El archivo está vacío.",
      tooLarge: "El archivo supera el límite de tamaño de {size} MB.",
      wrongFormat:
        "El archivo no coincide con el formato esperado para {label}.",
    },
    pageRange: {
      addAnother: "Añade al menos un rango más para dividir.",
      enterBoth: "Ingresa una página de inicio y una de fin.",
      wholeNumbers: "Los números de página deben ser números enteros.",
      outOfRange: "Las páginas deben estar entre 1 y {count}.",
      startAfterEnd: "La página de inicio no debe ser posterior a la de fin.",
      missingRange: "Faltan las páginas {from}-{to} en los rangos.",
      overlap: "Este rango se superpone con otro rango en la página {page}.",
    },
    dropzoneRejected: "El archivo fue rechazado.",
  },
  workspaceCommon: {
    fileSizeAndPage: "{size} · {count} página{plural}",
    removeFile: "Eliminar {name}",
    statusProcessingGeneric: "Procesando…",
    limits: {
      heading: "Límites",
      maxFileSize: "Máx. {size} por archivo",
      maxCombinedSize: "Máx. {size} combinado",
      maxFiles: "Hasta {count} archivos",
      maxPages: "Hasta {count} páginas",
      maxRanges: "Hasta {count} rangos",
    },
    filesHandlingLink: "Cómo manejamos tus archivos",
    result: {
      heading: "Resultado",
      filenameAndSize: "{name} · {size}",
      downloadButton: "Descargar",
      clearButton: "Borrar resultado",
      processAnotherButton: "Procesar otro archivo",
      cancelButton: "Cancelar",
      statusCancelled: "Cancelado.",
    },
  },
  apiErrors: {
    invalid_content_type:
      "No se pudo procesar la solicitud. Inténtalo de nuevo.",
    invalid_field:
      "Falta información necesaria en la solicitud. Inténtalo de nuevo.",
    missing_file:
      "No se recibió ningún archivo. Selecciona un archivo e inténtalo de nuevo.",
    invalid_file_type: "Este tipo de archivo no es compatible.",
    empty_file: "El archivo seleccionado está vacío.",
    file_too_large: "El archivo seleccionado es demasiado grande.",
    too_many_files: "Se seleccionaron demasiados archivos.",
    not_enough_files: "Selecciona al menos dos archivos para continuar.",
    request_too_large:
      "La carga combinada es demasiado grande. Prueba con menos archivos o más pequeños.",
    unreadable_pdf: "No se pudo leer este PDF. Es posible que esté dañado.",
    page_count_exceeded:
      "Este PDF tiene demasiadas páginas para esta herramienta.",
    invalid_ranges:
      "Los rangos de páginas no son válidos. Revísalos e inténtalo de nuevo.",
    output_count_exceeded: "Esto generaría demasiados archivos de salida.",
    encrypted_pdf:
      "Este PDF está protegido con contraseña y no se puede procesar.",
    no_extractable_text: "No se encontró texto legible en este PDF.",
    text_too_long:
      "El contenido de texto de este PDF es demasiado grande para esta herramienta.",
    invalid_format: "El formato seleccionado no es compatible.",
    rate_limited:
      "Demasiadas solicitudes. Espera un momento e inténtalo de nuevo.",
    internal_error: "Algo salió mal al procesar tu solicitud.",
  },
}

export default es
