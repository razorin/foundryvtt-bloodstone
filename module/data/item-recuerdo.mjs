import { BloodstoneItemBaseData } from "./item-base.mjs";

const { NumberField } = foundry.data.fields;

export class RecuerdoData extends BloodstoneItemBaseData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      destreza: new NumberField({
        required: true,
        nullable: false,
        integer: true,
        min: 0,
        max: 4,
        initial: 1,
      }),
      ingenio: new NumberField({
        required: true,
        nullable: false,
        integer: true,
        min: 0,
        max: 4,
        initial: 1,
      }),
      voluntad: new NumberField({
        required: true,
        nullable: false,
        integer: true,
        min: 0,
        max: 4,
        initial: 1,
      }),
    };
  }
}
