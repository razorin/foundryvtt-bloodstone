const {
  BooleanField,
  HTMLField,
  NumberField,
  SchemaField,
} = foundry.data.fields;

function resourceField(initialValue, initialMax, maxLimit = 12) {
  return new SchemaField({
    value: new NumberField({
      required: true,
      nullable: false,
      integer: true,
      min: 0,
      max: maxLimit,
      initial: initialValue,
    }),
    max: new NumberField({
      required: true,
      nullable: false,
      integer: true,
      min: 0,
      max: maxLimit,
      initial: initialMax,
    }),
  });
}

function attributeField() {
  return new SchemaField({
    base: new NumberField({
      required: true,
      nullable: false,
      integer: true,
      min: 0,
      max: 4,
      initial: 0,
    }),
    mejora: new NumberField({
      required: true,
      nullable: false,
      integer: true,
      min: -4,
      max: 4,
      initial: 0,
    }),
    max: new NumberField({
      required: true,
      nullable: false,
      integer: true,
      min: 1,
      max: 5,
      initial: 4,
    }),
  });
}

export class CazadorData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      sangre: resourceField(5, 5, 10),
      aguante: resourceField(3, 3, 6),
      lucidez: resourceField(0, 4, 8),
      bandolera: resourceField(4, 4, 8),
      atributos: new SchemaField({
        destreza: attributeField(),
        ingenio: attributeField(),
        voluntad: attributeField(),
      }),
      taller: new SchemaField({
        visitado: new BooleanField({ initial: false }),
        accionesRestantes: new NumberField({
          required: true,
          nullable: false,
          integer: true,
          min: 0,
          max: 4,
          initial: 2,
        }),
      }),
      biografia: new HTMLField({ initial: "" }),
      notas: new HTMLField({ initial: "" }),
    };
  }

  prepareDerivedData() {
    this.sangre.value = Math.clamp(this.sangre.value, 0, this.sangre.max);
    this.aguante.value = Math.clamp(this.aguante.value, 0, this.aguante.max);
    this.lucidez.value = Math.clamp(this.lucidez.value, 0, this.lucidez.max);
    this.bandolera.value = Math.clamp(this.bandolera.value, 0, this.bandolera.max);

    this.muerto = this.sangre.value <= 0;

    const actor = this.parent;
    const recuerdo = actor?.items?.find((i) => i.type === "recuerdo") ?? null;

    for (const key of ["destreza", "ingenio", "voluntad"]) {
      const attr = this.atributos[key];
      const baseValue = recuerdo ? Number(recuerdo.system[key] ?? 0) : Number(attr.base ?? 0);
      attr.origenBase = baseValue;
      attr.value = Math.clamp(baseValue + Number(attr.mejora ?? 0), 0, attr.max);
    }
  }
}
