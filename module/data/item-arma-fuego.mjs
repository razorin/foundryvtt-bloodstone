import { BloodstoneItemBaseData } from "./item-base.mjs";

const { BooleanField, NumberField, SchemaField } = foundry.data.fields;

export class ArmaFuegoData extends BloodstoneItemBaseData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      equipado: new BooleanField({ initial: false }),
      bloqueo: new NumberField({ required: true, nullable: false, integer: true, min: 2, max: 6, initial: 4 }),
      aturdir: new NumberField({ required: true, nullable: false, integer: true, min: 2, max: 6, initial: 6 }),
      costeBloqueo: new NumberField({ required: true, nullable: false, integer: true, min: 1, max: 4, initial: 1 }),
      costeAturdir: new NumberField({ required: true, nullable: false, integer: true, min: 1, max: 4, initial: 2 }),
      balas: new SchemaField({
        value: new NumberField({ required: true, nullable: false, integer: true, min: 0, max: 12, initial: 6 }),
        max: new NumberField({ required: true, nullable: false, integer: true, min: 1, max: 12, initial: 6 }),
      }),
    };
  }

  prepareDerivedData() {
    this.balas.value = Math.clamp(this.balas.value, 0, this.balas.max);
  }
}
