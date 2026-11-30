export const BLOODSTONE = {
  ID: "bloodstone",

  DEFAULT_ICONS: {
    cazador: "systems/bloodstone/assets/icons/hunter.svg",
    origen: "systems/bloodstone/assets/icons/origen.svg",
    recuerdo: "systems/bloodstone/assets/icons/recuerdo.svg",
    atuendo: "systems/bloodstone/assets/icons/atuendo.svg",
    armaTruco: "systems/bloodstone/assets/icons/arma-truco.svg",
    armaFuego: "systems/bloodstone/assets/icons/arma-fuego.svg",
    objeto: "systems/bloodstone/assets/icons/objeto.svg",
  },

  ATRIBUTOS: {
    destreza: {
      label: "BLOODSTONE.Attributes.Destreza",
      desc: "BLOODSTONE.Attributes.DestrezaDesc",
    },
    ingenio: {
      label: "BLOODSTONE.Attributes.Ingenio",
      desc: "BLOODSTONE.Attributes.IngenioDesc",
    },
    voluntad: {
      label: "BLOODSTONE.Attributes.Voluntad",
      desc: "BLOODSTONE.Attributes.VoluntadDesc",
    },
  },

  SITUACIONES: {
    controlada: {
      label: "Controlada",
      outcomes: {
        critical: "Crítico. Tienes éxito e incrementas el grado de efecto.",
        success: "Éxito. Todo sale como se planeó.",
        partial_success: "Vacilas. Retírate y prueba un enfoque diferente, o hazlo con una consecuencia menor: complicación menor, efecto reducido, daño menor o pasas a una situación arriesgada.",
        fail: "Vacilas. Insiste aprovechando una oportunidad arriesgada o retírate y prueba un enfoque diferente.",
      },
    },
    arriesgada: {
      label: "Arriesgada",
      outcomes: {
        critical: "Crítico. Tienes éxito e incrementas el grado de efecto.",
        success: "Éxito. Todo sale como se planeó.",
        partial_success: "Éxito parcial. Lo consigues, pero también sufres una consecuencia: complicación, daño, efecto reducido, empeora la situación u oportunidad perdida.",
        fail: "Fallo. Las cosas van mal y sufres una consecuencia: daño, complicación, empeora la situación u oportunidad perdida.",
      },
    },
    desesperada: {
      label: "Desesperada",
      outcomes: {
        critical: "Crítico. Tienes éxito e incrementas el grado de efecto.",
        success: "Éxito. Todo sale como se planeó.",
        partial_success: "Éxito parcial. Lo logras, pero sufres una consecuencia grave: daño grave, complicación grave o efecto reducido.",
        fail: "Fallo catastrófico. Sufres consecuencias graves: daño grave, complicación grave o pierdes esta oportunidad de acción.",
      },
    },
  },

  EFECTOS: {
    nulo: "Nulo",
    limitado: "Limitado",
    estandar: "Estándar",
    excelente: "Excelente",
    extremo: "Extremo",
  },

  RESISTENCIA: {
    perfecto: {
      title: "PERFECTO",
      cssClass: "critical",
      message: "Evitas la consecuencia por completo y recuperas 1 punto de Sangre.",
    },
    bien: {
      title: "BIEN",
      cssClass: "success",
      message: "Evitas la consecuencia por completo.",
    },
    casi: {
      title: "CASI",
      cssClass: "partial_success",
      message: "Reduces la consecuencia parcialmente.",
    },
    mal: {
      title: "MAL",
      cssClass: "fail",
      message: "Sufres la consecuencia al completo.",
    },
  },

  PLEGARIA_TALLER: {
    critical: {
      title: "EL PRIMER CAZADOR LLORA SANGRE POR TI",
      cssClass: "critical",
      sangre: "full",
      message: "El primer cazador llora sangre por ti. Recuperas toda la Sangre.",
    },
    success: {
      title: "EL PRIMER CAZADOR TE BENDICE",
      cssClass: "success",
      sangre: 3,
      message: "El primer cazador te bendice. Recuperas 3 puntos de Sangre.",
    },
    partial_success: {
      title: "EL PRIMER CAZADOR TE SUSURRA AL OÍDO",
      cssClass: "partial_success",
      sangre: 2,
      message: "El primer cazador te susurra al oído. Recuperas 2 puntos de Sangre.",
    },
    fail: {
      title: "EL PRIMER CAZADOR TE CONTEMPLA",
      cssClass: "fail",
      sangre: 1,
      message: "El primer cazador te contempla. Recuperas 1 punto de Sangre.",
    },
  },

  PREGUNTAS_ESPIRITUS: [
    "¿Cómo puedo dañarlos?",
    "¿Cuál es su punto débil?",
    "¿Dónde puedo esconderme?",
    "¿Qué está ocurriendo realmente aquí?",
    "¿Qué hay oculto o perdido?",
    "¿Qué pretenden hacer?",
    "¿Quién es el más peligroso?",
  ],

  CATEGORIAS_OBJETO: {
    consumible: "BLOODSTONE.ItemFields.Categorias.consumible",
    herramienta: "BLOODSTONE.ItemFields.Categorias.herramienta",
    inventario: "BLOODSTONE.ItemFields.Categorias.inventario",
  },

  EFECTOS_AUTO: {
    ninguno: "BLOODSTONE.ItemFields.EfectosAuto.ninguno",
    vialSangre: "BLOODSTONE.ItemFields.EfectosAuto.vialSangre",
    balaPlata: "BLOODSTONE.ItemFields.EfectosAuto.balaPlata",
    campana: "BLOODSTONE.ItemFields.EfectosAuto.campana",
    piedraSangre: "BLOODSTONE.ItemFields.EfectosAuto.piedraSangre",
  },

  STARTER_BANDOLERA: [
    {
      name: "Antídoto",
      type: "objeto",
      img: "systems/bloodstone/assets/icons/objeto.svg",
      system: {
        categoria: "consumible",
        usaBandolera: true,
        efectoAuto: "ninguno",
        usos: { value: 0, max: 0 },
        cantidad: 1,
        descripcion: "<p>Neutraliza venenos, toxinas y miasmas corruptos de Heliwyr. Tacha una carga de Bandolera para usarlo.</p>",
      },
    },
    {
      name: "Bala de plata",
      type: "objeto",
      img: "systems/bloodstone/assets/icons/bala-plata.svg",
      system: {
        categoria: "consumible",
        usaBandolera: true,
        efectoAuto: "balaPlata",
        usos: { value: 0, max: 0 },
        cantidad: 1,
        descripcion: "<p>Munición de plata bendecida empleada para recargar tu arma de fuego (tira 1d por cada carga de Bandolera invertida al recargar).</p>",
      },
    },
    {
      name: "Bomba de ácido",
      type: "objeto",
      img: "systems/bloodstone/assets/icons/objeto.svg",
      system: {
        categoria: "consumible",
        usaBandolera: true,
        efectoAuto: "ninguno",
        usos: { value: 0, max: 0 },
        cantidad: 1,
        descripcion: "<p>Frasco corrosivo capaz de disolver armaduras, cerraduras o carne abominable. Tacha una carga de Bandolera para usarlo.</p>",
      },
    },
    {
      name: "Bomba de humo",
      type: "objeto",
      img: "systems/bloodstone/assets/icons/objeto.svg",
      system: {
        categoria: "consumible",
        usaBandolera: true,
        efectoAuto: "ninguno",
        usos: { value: 0, max: 0 },
        cantidad: 1,
        descripcion: "<p>Nube espesa y asfixiante ideal para desorientar enemigos o cubrir una retirada. Tacha una carga de Bandolera para usarla.</p>",
      },
    },
    {
      name: "Bomba incendiaria",
      type: "objeto",
      img: "systems/bloodstone/assets/icons/objeto.svg",
      system: {
        categoria: "consumible",
        usaBandolera: true,
        efectoAuto: "ninguno",
        usos: { value: 0, max: 0 },
        cantidad: 1,
        descripcion: "<p>Artefacto alquímico que estalla en llamas purificadoras, temido por las bestias de la noche. Tacha una carga de Bandolera para usarla.</p>",
      },
    },
    {
      name: "Vial de sangre",
      type: "objeto",
      img: "systems/bloodstone/assets/icons/vial-sangre.svg",
      system: {
        categoria: "consumible",
        usaBandolera: true,
        efectoAuto: "vialSangre",
        usos: { value: 0, max: 0 },
        cantidad: 1,
        descripcion: "<p>Sangre curativa destilada. Al usarlo tachas una carga de Bandolera y recuperas <strong>2 puntos de Sangre</strong>.</p>",
      },
    },
    {
      name: "Campana espiritual",
      type: "objeto",
      img: "systems/bloodstone/assets/icons/campana.svg",
      system: {
        categoria: "herramienta",
        usaBandolera: false,
        efectoAuto: "campana",
        usos: { value: 0, max: 0 },
        cantidad: 1,
        descripcion: "<p>Tañes tu campana espiritual para invocar a un espíritu de otro mundo y hacerle una pregunta por cada punto de Lucidez que gastes.</p>",
      },
    },
    {
      name: "Equipo de escalada",
      type: "objeto",
      img: "systems/bloodstone/assets/icons/objeto.svg",
      system: {
        categoria: "herramienta",
        usaBandolera: false,
        efectoAuto: "ninguno",
        usos: { value: 0, max: 0 },
        cantidad: 1,
        descripcion: "<p>Cuerdas, garfios y pitones para ascender por tejados góticos, campanarios y muros desmoronados.</p>",
      },
    },
    {
      name: "Herramientas de artesano",
      type: "objeto",
      img: "systems/bloodstone/assets/icons/objeto.svg",
      system: {
        categoria: "herramienta",
        usaBandolera: false,
        efectoAuto: "ninguno",
        usos: { value: 0, max: 0 },
        cantidad: 1,
        descripcion: "<p>Ganzúas, tenazas, limas y útiles precisos para forzar mecanismos o reparar equipamiento.</p>",
      },
    },
    {
      name: "Lámpara de mano",
      type: "objeto",
      img: "systems/bloodstone/assets/icons/objeto.svg",
      system: {
        categoria: "herramienta",
        usaBandolera: false,
        efectoAuto: "ninguno",
        usos: { value: 0, max: 0 },
        cantidad: 1,
        descripcion: "<p>Linterna de aceite de latón que rasga la niebla y la penumbra de las callejuelas de Heliwyr.</p>",
      },
    },
    {
      name: "Monóculo",
      type: "objeto",
      img: "systems/bloodstone/assets/icons/objeto.svg",
      system: {
        categoria: "herramienta",
        usaBandolera: false,
        efectoAuto: "ninguno",
        usos: { value: 0, max: 0 },
        cantidad: 1,
        descripcion: "<p>Lente tallada con precisión para observar horrores lejanos, inscripciones ocultas o detalles extraños.</p>",
      },
    },
    {
      name: "Piedra de sangre",
      type: "objeto",
      img: "systems/bloodstone/assets/icons/piedra-sangre.svg",
      system: {
        categoria: "herramienta",
        usaBandolera: false,
        efectoAuto: "piedraSangre",
        usos: { value: 0, max: 0 },
        cantidad: 1,
        descripcion: "<p>Una vez por cacería, puedes utilizar tu piedra de sangre para visitar <strong>El Taller</strong> a través de un viaje onírico.</p>",
      },
    },
  ],
};
