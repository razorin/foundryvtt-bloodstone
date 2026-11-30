import { BloodstoneItemBaseData } from "./item-base.mjs";

const { BooleanField, NumberField, StringField } = foundry.data.fields;

export class ArmaTrucoData extends BloodstoneItemBaseData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      equipado: new BooleanField({ initial: false }),
      formaBaseNombre: new StringField({ required: true, blank: true, initial: "Forma Base" }),
      formaAlternativaNombre: new StringField({ required: true, blank: true, initial: "Forma Alternativa" }),
      costeBase: new NumberField({ required: true, nullable: false, integer: true, min: 0, max: 3, initial: 1 }),
      costeAlternativa: new NumberField({ required: true, nullable: false, integer: true, min: 0, max: 3, initial: 2 }),
      rasgoEspecial: new StringField({ required: true, blank: true, initial: "" }),
      puedeImbuirSangre: new BooleanField({ initial: true }),
    };
  }
}
