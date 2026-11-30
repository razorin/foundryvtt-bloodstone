import { BloodstoneItemBaseData } from "./item-base.mjs";

const { BooleanField, NumberField, SchemaField, StringField } = foundry.data.fields;

export class AtuendoData extends BloodstoneItemBaseData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      equipado: new BooleanField({ initial: false }),
      armaduraComun: new SchemaField({
        value: new NumberField({ required: true, nullable: false, integer: true, min: 0, max: 6, initial: 2 }),
        max: new NumberField({ required: true, nullable: false, integer: true, min: 0, max: 6, initial: 2 }),
      }),
      armaduraEspecial: new SchemaField({
        value: new NumberField({ required: true, nullable: false, integer: true, min: 0, max: 3, initial: 1 }),
        max: new NumberField({ required: true, nullable: false, integer: true, min: 0, max: 3, initial: 1 }),
      }),
      habilidadEspecial: new StringField({ required: true, blank: true, initial: "" }),
      bonoAtributo: new StringField({
        required: true,
        blank: true,
        choices: ["", "destreza", "ingenio", "voluntad"],
        initial: "",
      }),
    };
  }

  prepareDerivedData() {
    this.armaduraComun.value = Math.clamp(this.armaduraComun.value, 0, this.armaduraComun.max);
    this.armaduraEspecial.value = Math.clamp(this.armaduraEspecial.value, 0, this.armaduraEspecial.max);
  }
}
