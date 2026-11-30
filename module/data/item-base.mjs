const { HTMLField } = foundry.data.fields;

export class BloodstoneItemBaseData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      descripcion: new HTMLField({ initial: "" }),
    };
  }
}
