import { BLOODSTONE } from "../config.mjs";

const { api, sheets } = foundry.applications;
const { TextEditor } = foundry.applications.ux;

export class BloodstoneItemSheet extends api.HandlebarsApplicationMixin(sheets.ItemSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["bloodstone", "sheet", "item"],
    position: {
      width: 540,
      height: 540,
    },
    window: {
      resizable: true,
    },
    form: {
      submitOnChange: true,
      closeOnSubmit: false,
    },
    actions: {
      onEditImage: this._onEditImage,
    },
  };

  static PARTS = {
    header: {
      template: "systems/bloodstone/templates/item/item-header.hbs",
    },
    body: {
      template: "systems/bloodstone/templates/item/item-body.hbs",
      scrollable: [""],
    },
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const item = this.item;

    return {
      ...context,
      item,
      system: item.system,
      editable: this.isEditable,
      typeLabel: game.i18n.localize(`TYPES.Item.${item.type}`),
      isOrigen: item.type === "origen",
      isRecuerdo: item.type === "recuerdo",
      isAtuendo: item.type === "atuendo",
      isArmaTruco: item.type === "armaTruco",
      isArmaFuego: item.type === "armaFuego",
      isObjeto: item.type === "objeto",
      bonoAtributoChoices: {
        "": game.i18n.localize("BLOODSTONE.ItemFields.Ninguno"),
        destreza: game.i18n.localize("BLOODSTONE.Attributes.Destreza"),
        ingenio: game.i18n.localize("BLOODSTONE.Attributes.Ingenio"),
        voluntad: game.i18n.localize("BLOODSTONE.Attributes.Voluntad"),
      },
      categoriaChoices: Object.fromEntries(
        Object.entries(BLOODSTONE.CATEGORIAS_OBJETO).map(([k, v]) => [k, game.i18n.localize(v)])
      ),
      efectoAutoChoices: Object.fromEntries(
        Object.entries(BLOODSTONE.EFECTOS_AUTO).map(([k, v]) => [k, game.i18n.localize(v)])
      ),
      enrichedDescripcion: await TextEditor.implementation.enrichHTML(item.system.descripcion ?? "", {
        relativeTo: item,
        secrets: item.isOwner,
      }),
    };
  }

  static async _onEditImage(_event, target) {
    const field = target.dataset.field || "img";
    const current = foundry.utils.getProperty(this.document, field);
    const FilePickerImpl = foundry.applications.apps.FilePicker.implementation;
    const fp = new FilePickerImpl({
      type: "image",
      current,
      callback: (path) => this.document.update({ [field]: path }),
    });
    return fp.browse();
  }
}
