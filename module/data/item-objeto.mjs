import { BloodstoneItemBaseData } from "./item-base.mjs";

const { BooleanField, NumberField, SchemaField, StringField } = foundry.data.fields;

export class ObjetoData extends BloodstoneItemBaseData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      categoria: new StringField({
        required: true,
        choices: ["consumible", "herramienta", "inventario"],
        initial: "inventario",
      }),
      usaBandolera: new BooleanField({ initial: false }),
      efectoAuto: new StringField({
        required: true,
        choices: ["ninguno", "vialSangre", "balaPlata", "campana", "piedraSangre"],
        initial: "ninguno",
      }),
      usos: new SchemaField({
        value: new NumberField({ required: true, nullable: false, integer: true, min: 0, max: 99, initial: 0 }),
        max: new NumberField({ required: true, nullable: false, integer: true, min: 0, max: 99, initial: 0 }),
      }),
      cantidad: new NumberField({ required: true, nullable: false, integer: true, min: 0, max: 999, initial: 1 }),
    };
  }

  prepareDerivedData() {
    if (this.usos.max > 0) {
      this.usos.value = Math.clamp(this.usos.value, 0, this.usos.max);
    }
  }
}
