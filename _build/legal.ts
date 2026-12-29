// Textos legales. Pendientes de revisar con un abogado antes de publicar la app.
// La web (web/build.mjs) los copia tal cual: si cambian, regenerar y subir la web.
export type LegalDoc = { title: string; updated: string; intro: string; sections: { h: string; p: string }[] };

export const LEGAL: Record<string, LegalDoc> = {
  "privacy": {
    "title": "Política de privacidad",
    "updated": "Última actualización: 29 de diciembre de 2026",
    "intro": "Aquí te contamos, sin letra pequeña, qué datos tuyos usa Bolsik, para qué y qué derechos tienes. Cumple el Reglamento General de Protección de Datos (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD).",
    "sections": [
      {
        "h": "1. Quién es el responsable",
        "p": "Javier Larrea, España.\nContacto para cualquier tema de privacidad: contacto@bolsik.com."
      },
      {
        "h": "2. Qué datos usamos",
        "p": "• Los de tu cuenta: nombre, email y contraseña (guardada cifrada; nunca la vemos).\n• Lo que haces en la app: las acciones y los bonos que sigues y los avisos de «Reportar un error» que nos envías.\n• Tu cartera, solo si la apuntas: qué acciones compraste, cuántas y a qué precio. La escribes tú a mano y solo la ves tú.\n• Datos técnicos: los que tu móvil envía al conectarse (dirección IP, modelo, sistema e idioma), para que la app funcione y sea segura.\n• En la web bolsik.com contamos las visitas sin cookies y sin identificarte: solo qué página se abre, cuándo, desde qué web llegas (por ejemplo, Google o Instagram) y si es móvil u ordenador. El contador no apunta tu IP ni nada que permita saber quién eres (como en cualquier web, el servidor la ve un momento al conectarte).\nNo pedimos ni guardamos datos bancarios, del bróker ni tu DNI. Bolsik no se conecta a tu bróker."
      },
      {
        "h": "3. Para qué y con qué base legal",
        "p": "• Darte el servicio (cuenta, noticias de lo que sigues, tu cartera): porque es necesario para el servicio que aceptas al registrarte (art. 6.1.b RGPD).\n• Seguridad, evitar abusos y estadísticas de uso agregadas: interés legítimo en mantener la app segura y mejorarla (art. 6.1.f).\nBolsik no tiene anuncios. Si algún día los añadimos, actualizaremos esta política y te pediremos permiso antes de usar ningún dato para publicidad.\nNo vendemos tus datos. No tomamos decisiones automáticas con efectos legales sobre ti."
      },
      {
        "h": "4. Quién más los trata",
        "p": "Proveedores que nos prestan servicio y solo pueden usar los datos siguiendo nuestras instrucciones:\n• Supabase: base de datos y cuentas.\n• Resend: envía los emails con tu código de acceso.\n• Expo: entrega las actualizaciones de la app.\n• Anthropic (Claude): escribe los resúmenes. Solo recibe el texto de las noticias públicas, nunca datos tuyos.\n• TradingView: muestra los gráficos. Al abrir uno, tu móvil se conecta a TradingView, que recibe datos técnicos como tu dirección IP según su propia política de privacidad.\nAlgunos están en EE. UU. Las transferencias se protegen con el Marco de Privacidad de Datos UE-EE. UU. o con cláusulas contractuales tipo de la Comisión Europea."
      },
      {
        "h": "5. Cuánto tiempo",
        "p": "Mientras tengas la cuenta. Si la eliminas, borramos tus datos al momento y las copias de seguridad desaparecen en un máximo de 30 días. Solo guardaríamos algo más tiempo si una ley lo obliga."
      },
      {
        "h": "6. Tus derechos",
        "p": "Puedes pedir acceso, rectificación, supresión, oposición, limitación y portabilidad de tus datos escribiendo a contacto@bolsik.com. También puedes descargar tus datos y eliminar tu cuenta desde Perfil. Te responderemos en menos de un mes.\nSi crees que no lo hacemos bien, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es)."
      },
      {
        "h": "7. Edad mínima",
        "p": "Puedes usar Bolsik desde los 14 años, la edad a partir de la cual la ley española permite dar tu consentimiento para el uso de tus datos (art. 7 LOPDGDD). Si tienes menos de 14 años, no te registres."
      },
      {
        "h": "8. Cambios",
        "p": "Si cambiamos algo importante de esta política, te avisaremos en la app antes de que se aplique."
      }
    ]
  },
  "terms": {
    "title": "Términos y condiciones",
    "updated": "Última actualización: 21 de diciembre de 2026",
    "intro": "Estas son las reglas para usar Bolsik. Al crear tu cuenta las aceptas.",
    "sections": [
      {
        "h": "1. Qué es Bolsik",
        "p": "Bolsik es una app gratuita que reúne noticias de bolsa, bonos y economía publicadas por medios de comunicación y fuentes oficiales, las resume de forma breve con ayuda de inteligencia artificial y te enlaza al artículo original. También ofrece estudios de empresas hechos con sus cuentas oficiales, herramientas de cálculo orientativas (costes de compra, cambio de moneda, Letras del Tesoro) y las opiniones firmadas de su autor."
      },
      {
        "h": "2. No es asesoramiento financiero",
        "p": "Bolsik no tiene en cuenta tu situación personal y no te dice qué hacer con tu dinero. Las opiniones y operaciones que publica su autor son generales, iguales para todo el mundo y no están adaptadas a ti. Lee el «Aviso de no asesoramiento» y «Quién opina y cómo» en Perfil."
      },
      {
        "h": "3. Contenido de terceros",
        "p": "Las noticias son de sus medios y autores. Bolsik muestra el titular, un resumen breve escrito con sus propias palabras y el enlace al original; para la información completa, lee siempre la fuente. Los nombres y marcas de los medios pertenecen a sus dueños y solo se usan para indicar de dónde viene cada noticia.\nSi eres un medio y prefieres no aparecer en Bolsik, escríbenos a contacto@bolsik.com y te retiraremos en un máximo de 72 horas."
      },
      {
        "h": "4. Resúmenes hechos con IA",
        "p": "Los resúmenes los genera automáticamente un sistema de inteligencia artificial y pueden contener errores u omisiones. Cada tarjeta lo indica y tiene el botón «Reportar un error»."
      },
      {
        "h": "5. Datos de mercado",
        "p": "Precios, tipos de cambio, comisiones de brokers y rentabilidades pueden tener retraso o no estar actualizados. Compruébalos en la fuente oficial o en tu broker antes de tomar decisiones."
      },
      {
        "h": "6. Tu cuenta",
        "p": "Debes tener al menos 14 años y dar datos reales. Eres responsable de tu contraseña. En las opiniones solo hay frases predefinidas; no se permite usar la app para spam, manipular reacciones de forma automática o intentar acceder a datos de otras personas. Podemos suspender cuentas que incumplan estas reglas."
      },
      {
        "h": "7. Publicidad",
        "p": "Ahora mismo Bolsik no tiene anuncios. Si en el futuro los incluimos, irán siempre marcados como «Publicidad», te avisaremos antes y actualizaremos estos términos. Lo mismo si algún día mostramos enlaces a brókeres por los que recibamos una comisión: lo indicaremos al lado."
      },
      {
        "h": "8. Responsabilidad",
        "p": "Bolsik se ofrece «tal cual», gratis y sin garantía de que esté siempre disponible o libre de errores. No respondemos de las decisiones de inversión que tomes ni de pérdidas derivadas de ellas. Esto no limita los derechos que te da la ley como consumidor."
      },
      {
        "h": "9. Cambios y baja",
        "p": "Podemos actualizar estos términos y te avisaremos de los cambios importantes. Puedes dejar de usar Bolsik y eliminar tu cuenta cuando quieras desde Perfil."
      },
      {
        "h": "10. Ley aplicable",
        "p": "Se aplica la ley española. Para cualquier conflicto, los juzgados de tu domicilio si eres consumidor."
      }
    ]
  },
  "aviso": {
    "title": "Aviso legal",
    "updated": "Información exigida por la Ley 34/2002 (LSSI)",
    "intro": "Datos del titular de Bolsik.",
    "sections": [
      {
        "h": "Titular",
        "p": "Javier Larrea, España\nEmail: contacto@bolsik.com"
      },
      {
        "h": "Actividad",
        "p": "Agregador gratuito de noticias financieras con resúmenes breves y enlaces a la fuente original, estudios de empresas con datos oficiales y opiniones firmadas por su titular. Proyecto personal sin ánimo de lucro por ahora: no tiene anuncios ni cobra a los usuarios. Bolsik no es una empresa de servicios de inversión ni una entidad registrada en la CNMV, y no presta asesoramiento financiero personalizado."
      },
      {
        "h": "Propiedad intelectual",
        "p": "El diseño, el código y los textos propios de Bolsik son de su titular. Los titulares y contenidos enlazados pertenecen a sus medios y autores."
      },
      {
        "h": "Enlaces",
        "p": "Bolsik enlaza a webs de terceros sobre las que no tiene control y no responde de su contenido. Si detectas un enlace a contenido ilícito, avísanos a contacto@bolsik.com y lo retiraremos."
      }
    ]
  },
  "advice": {
    "title": "Aviso de no asesoramiento",
    "updated": "Léelo antes de invertir",
    "intro": "Bolsik informa y opina en general; no te dice qué hacer con tu dinero.",
    "sections": [
      {
        "h": "Información y opiniones generales",
        "p": "Bolsik resume noticias públicas, hace estudios de empresas con sus cuentas oficiales y publica las opiniones de su autor. Nada de eso tiene en cuenta tu situación personal, tus objetivos ni el riesgo que puedes asumir: por eso no es asesoramiento ni una recomendación personalizada. Antes de invertir, piensa si encaja contigo y, si lo necesitas, consulta a una entidad autorizada."
      },
      {
        "h": "Las opiniones y los puntos del gráfico pueden fallar",
        "p": "Las valoraciones son la opinión de una persona en un momento concreto, y los puntos de entrada y salida salen de un método automático que no conoce el futuro. Ambos pueden equivocarse, y lo que pasó antes no garantiza lo que pasará. Más detalles en «Quién opina y cómo»."
      },
      {
        "h": "Bolsik no está registrado en la CNMV",
        "p": "Bolsik no es una empresa de servicios de inversión. Si quieres asesoramiento, acude a una entidad autorizada; puedes comprobarlo en cnmv.es."
      },
      {
        "h": "Riesgos",
        "p": "Invertir en bolsa conlleva riesgo de perder parte o todo el dinero invertido. Las rentabilidades pasadas no garantizan rentabilidades futuras. En valores en otra moneda, el tipo de cambio también puede hacerte ganar o perder."
      },
      {
        "h": "Resúmenes con IA y datos con retraso",
        "p": "Los resúmenes pueden tener errores y los precios, tipos y comisiones pueden no estar al día. Comprueba siempre la fuente original antes de decidir."
      }
    ]
  },
  "opinions": {
    "title": "Quién opina y cómo se hacen los análisis",
    "updated": "Última actualización: 22 de diciembre de 2026",
    "intro": "Bolsik publica dos tipos de contenido: los estudios de cada empresa, hechos por un programa con datos oficiales, y las opiniones firmadas por Javier. Aquí te contamos cómo se hace cada cosa, cada cuánto se actualiza, quién firma y qué intereses hay detrás.",
    "sections": [
      {
        "h": "Quién firma",
        "p": "Todas las opiniones y operaciones las firma Javier Larrea, fundador y titular de Bolsik. Javier es estudiante y no es asesor financiero registrado. Bolsik no es una empresa de servicios de inversión ni está registrada en la CNMV."
      },
      {
        "h": "Los estudios: datos, no opiniones",
        "p": "Cada estudio sale de las cuentas que la empresa presenta a la SEC (el regulador de la bolsa de EE. UU.): ventas, beneficio, deuda, caja, dividendos… Un programa los descarga, los ordena y los explica en sencillo. Nadie los retoca a mano ni opina en ellos. Comprobamos los datos con controles automáticos y comparándolos con lo que publican las propias empresas, pero pueden tener errores: si ves uno, escríbenos."
      },
      {
        "h": "La nota de cada empresa",
        "p": "La nota (de 0 a 100) compara a la empresa con las de su mismo grupo (por ejemplo, eléctricas con eléctricas) en cuatro partes: salud (deuda y liquidez), rentabilidad, crecimiento y calidad. Cada dato da de 1 a 10 puntos según dónde queda la empresa entre las de su grupo; la nota de cada parte es la media de sus datos, y la final, la media de las cuatro. Los bancos y las aseguradoras se miden con sus propios datos. La nota de calidad baja si la empresa ha tenido que rehacer cuentas, las ha presentado tarde o ha cambiado de auditor. La nota mide cómo está la empresa, no si su acción está cara o barata, y no es una recomendación de comprar ni vender."
      },
      {
        "h": "Los grandes inversores",
        "p": "En cada estudio puedes ver qué reglas de Benjamin Graham, Warren Buffett, Peter Lynch, Terry Smith y Joseph Piotroski cumple la empresa. Son las reglas que cada uno explicó en sus libros, cartas o estudios, aplicadas a los números de la empresa. No es lo que opinarían de ella: eso no lo sabemos."
      },
      {
        "h": "Cada cuánto se actualiza",
        "p": "Las cuentas se revisan cada noche y, cuando una empresa presenta resultados, el estudio se actualiza en menos de un día. El calendario de resultados se recalcula a diario. Las opiniones de Javier no se actualizan: cada una se queda como se publicó, con su fecha."
      },
      {
        "h": "Las opiniones de Javier",
        "p": "Además de los estudios, publicamos:\n· Reflexiones de Javier sobre los resultados que presenta una empresa, con dos valoraciones: cómo sale el negocio (favorable, neutral o desfavorable) y cómo ha reaccionado la bolsa (castigo exagerado, reacción lógica o subida exagerada), y a qué plazo piensa (menos de 1 año, de 1 a 3 años o 3 años o más).\n· Puntos de entrada y salida en el gráfico de cada empresa, calculados automáticamente con un método técnico fijo y público, el mismo para todas las empresas. El método está explicado en el propio gráfico, junto con cómo le habría ido en el pasado.\nLa ley europea (Reglamento 596/2014 sobre abuso de mercado) considera ambas cosas «recomendaciones de inversión». Son generales: las mismas para todo el mundo, sin tener en cuenta la situación de nadie. Cada persona puede interpretarlas según su criterio."
      },
      {
        "h": "Cómo se hacen",
        "p": "Se parte de datos públicos: las cuentas que las empresas presentan a la SEC (el regulador de la bolsa de EE. UU.) y los precios de cierre de cada día. Para las reflexiones, un sistema de inteligencia artificial prepara un primer borrador; Javier lo revisa, lo corrige y decide si se publica, y él es el responsable. Los puntos de entrada y salida los calcula un programa con reglas fijas (indicador RSI, medias móviles y un stop del 8 %), usando solo los precios que había cada día; Javier es el responsable del método."
      },
      {
        "h": "Fecha, hora y cambios",
        "p": "Cada opinión muestra el día y la hora en que se publicó. Una vez publicada no se puede cambiar: si Javier cambia de opinión o hay que corregir algo, publica una nueva. Los puntos del gráfico no se recalculan hacia atrás: un punto que salió un día se queda tal cual, haya acertado o no."
      },
      {
        "h": "Conflictos de interés",
        "p": "Cada opinión indica si Javier tiene acciones de esa empresa en el momento de publicarla. Javier no compra ni vende acciones de una empresa desde 24 horas antes hasta 2 días hábiles después de publicar sobre ella. Bolsik no recibe dinero de ninguna de las empresas de las que opina, ni de brókeres, ni de anunciantes. Si eso cambiara, se indicará junto a cada opinión afectada."
      },
      {
        "h": "Riesgos",
        "p": "Las opiniones pueden equivocarse y los resultados pasados no garantizan los futuros. Invertir en bolsa puede hacerte perder parte o todo el dinero, y en acciones en dólares el tipo de cambio también influye. No inviertas dinero que vayas a necesitar pronto ni sigas una operación sin entender por qué y cuánto puedes perder. Cada opinión lleva este aviso a la vista."
      },
      {
        "h": "Contacto",
        "p": "Si ves un error o crees que algo no es correcto, escríbenos a contacto@bolsik.com."
      }
    ]
  }
};
