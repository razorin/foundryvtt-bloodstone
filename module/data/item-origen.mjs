import { BloodstoneItemBaseData } from "./item-base.mjs";

const { NumberField, StringField } = foundry.data.fields;

export class OrigenData extends BloodstoneItemBaseData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      habilidadUnica: new StringField({ required: true, blank: true, initial: "" }),
      bonoRecarga: new NumberField({
        required: true,
        nullable: false,
        integer: true,
        min: 0,
        max: 4,
        initial: 0,
      }),
    };
  }
}
