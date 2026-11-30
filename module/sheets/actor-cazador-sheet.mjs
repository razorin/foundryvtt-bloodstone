import { BLOODSTONE } from "../config.mjs";
import { BloodstoneDialogs } from "../dice/dialogs.mjs";
import { BloodstoneChat } from "../dice/chat.mjs";
import { buildPipArray } from "../helpers/handlebars.mjs";

const { api, sheets } = foundry.applications;
const { TextEditor } = foundry.applications.ux;

export class BloodstoneCazadorSheet extends api.HandlebarsApplicationMixin(sheets.ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["bloodstone", "sheet", "actor", "cazador"],
    position: {
      width: 820,
      height: 790,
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
      setResourcePip: this._onSetResourcePip,
      setAttributePip: this._onSetAttributePip,
      setItemPip: this._onSetItemPip,
      rollAttribute: this._onRollAttribute,
      rollWeapon: this._onRollWeapon,
      rollFirearm: this._onRollFirearm,
      rollReload: this._onRollReload,
      rollResistance: this._onRollResistance,
      restoreAguante: this._onRestoreAguante,
      openItem: this._onOpenItem,
      deleteItem: this._onDeleteItem,
      equipItem: this._onEquipItem,
      createObjeto: this._onCreateObjeto,
      useObject: this._onUseObject,
      loadStarterKit: this._onLoadStarterKit,
      useCommonArmor: this._onUseCommonArmor,
      useSpecialArmor: this._onUseSpecialArmor,
      actionAyudar: this._onActionAyudar,
      actionInvocar: this._onActionInvocar,
      tallerRezar: this._onTallerRezar,
      tallerReparar: this._onTallerReparar,
      tallerReponer: this._onTallerReponer,
      tallerAltar: this._onTallerAltar,
      tallerReset: this._onTallerReset,
    },
  };

  static PARTS = {
    header: {
      template: "systems/bloodstone/templates/actor/cazador-header.hbs",
    },
    tabs: {
      template: "systems/bloodstone/templates/actor/cazador-tabs.hbs",
    },
    caceria: {
      template: "systems/bloodstone/templates/actor/cazador-caceria.hbs",
      scrollable: [""],
    },
    inventario: {
      template: "systems/bloodstone/templates/actor/cazador-inventario.hbs",
      scrollable: [""],
    },
    acciones: {
      template: "systems/bloodstone/templates/actor/cazador-acciones.hbs",
      scrollable: [""],
    },
    notas: {
      template: "systems/bloodstone/templates/actor/cazador-notas.hbs",
      scrollable: [""],
    },
  };

  static TABS = {
    primary: {
      initial: "caceria",
      tabs: [
        { id: "caceria", label: "BLOODSTONE.Sheet.Tabs.Caceria", icon: "fas fa-crosshairs" },
        { id: "inventario", label: "BLOODSTONE.Sheet.Tabs.Inventario", icon: "fas fa-suitcase" },
        { id: "acciones", label: "BLOODSTONE.Sheet.Tabs.Acciones", icon: "fas fa-moon" },
        { id: "notas", label: "BLOODSTONE.Sheet.Tabs.Notas", icon: "fas fa-feather-alt" },
      ],
    },
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actor = this.actor;
    const system = actor.system;

    const origen = actor.origen;
    const recuerdo = actor.recuerdo;
    const atuendo = actor.atuendoEquipado;
    const armaTruco = actor.armaTrucoEquipada;
    const armaFuego = actor.armaFuegoEquipada;

    const atuendos = actor.items.filter((i) => i.type === "atuendo");
    const armasTruco = actor.items.filter((i) => i.type === "armaTruco");
    const armasFuego = actor.items.filter((i) => i.type === "armaFuego");
    const consumibles = actor.items.filter((i) => i.type === "objeto" && i.system.categoria === "consumible");
    const herramientas = actor.items.filter((i) => i.type === "objeto" && i.system.categoria === "herramienta");
    const inventario = actor.items.filter((i) => i.type === "objeto" && i.system.categoria === "inventario");

    const atributos = ["destreza", "ingenio", "voluntad"].map((key) => ({
      key,
      label: game.i18n.localize(BLOODSTONE.ATRIBUTOS[key].label),
      desc: game.i18n.localize(BLOODSTONE.ATRIBUTOS[key].desc),
      value: system.atributos[key].value,
      max: system.atributos[key].max,
      pips: buildPipArray(system.atributos[key].value, system.atributos[key].max),
    }));

    return {
      ...context,
      actor,
      system,
      editable: this.isEditable,
      tabs: this._prepareTabs("primary"),
      origen,
      recuerdo,
      atuendo: atuendo
        ? {
            item: atuendo,
            comunPips: buildPipArray(atuendo.system.armaduraComun.value, atuendo.system.armaduraComun.max),
            especialPips: buildPipArray(atuendo.system.armaduraEspecial.value, atuendo.system.armaduraEspecial.max),
          }
        : null,
      armaTruco,
      armaFuego: armaFuego
        ? {
            item: armaFuego,
            balasPips: buildPipArray(armaFuego.system.balas.value, armaFuego.system.balas.max),
          }
        : null,
      sangrePips: buildPipArray(system.sangre.value, system.sangre.max),
      aguantePips: buildPipArray(system.aguante.value, system.aguante.max),
      lucidezPips: buildPipArray(system.lucidez.value, system.lucidez.max),
      bandoleraPips: buildPipArray(system.bandolera.value, system.bandolera.max),
      atributos,
      lowestAttr: actor.getLowestAttribute(),
      atuendos,
      armasTruco,
      armasFuego,
      consumibles,
      herramientas,
      inventario: inventario.map((item) => ({
        item,
        hasUses: item.system.usos.max > 0,
        usosPips: item.system.usos.max > 0 ? buildPipArray(item.system.usos.value, item.system.usos.max) : [],
      })),
      preguntasEspiritus: BLOODSTONE.PREGUNTAS_ESPIRITUS,
      enrichedBiografia: await TextEditor.implementation.enrichHTML(system.biografia ?? "", {
        relativeTo: actor,
        secrets: actor.isOwner,
      }),
      enrichedNotas: await TextEditor.implementation.enrichHTML(system.notas ?? "", {
        relativeTo: actor,
        secrets: actor.isOwner,
      }),
    };
  }

  /** @override */
  async _preparePartContext(partId, context, options) {
    context = await super._preparePartContext(partId, context, options);
    if (["caceria", "inventario", "acciones", "notas"].includes(partId)) {
      context.tab = context.tabs[partId];
    }
    return context;
  }

  /* -------------------------------------------- */
  /*  Drag & Drop híbrido                         */
  /* -------------------------------------------- */

  /** @override */
  async _onDropItem(event, itemOrData) {
    if (!this.isEditable) return false;
    const item =
      itemOrData instanceof Item
        ? itemOrData
        : await Item.implementation.fromDropData(itemOrData);
    if (!item) return false;

    if (item.parent === this.actor) {
      return super._onDropItem(event, itemOrData);
    }

    const itemData = item.toObject();

    // Origen y Recuerdo: reemplazo único automático
    if (itemData.type === "origen" || itemData.type === "recuerdo") {
      return this.actor.replaceSingleSlotItem(itemData);
    }

    // Atuendo, Arma con Truco y Arma de Fuego: multi-item en inventario + autoequipar si el hueco está vacío o si se suelta sobre la ranura activa
    if (["atuendo", "armaTruco", "armaFuego"].includes(itemData.type)) {
      const droppedOnActiveSlot = Boolean(event.target?.closest?.(`[data-drop-equip="${itemData.type}"]`));
      const hasEquipped = this.actor.items.some((i) => i.type === itemData.type && i.system.equipado);

      if (droppedOnActiveSlot || !hasEquipped) {
        const unequipUpdates = this.actor.items
          .filter((i) => i.type === itemData.type && i.system.equipado)
          .map((i) => ({ _id: i.id, "system.equipado": false }));
        if (unequipUpdates.length) {
          await this.actor.updateEmbeddedDocuments("Item", unequipUpdates);
        }
        itemData.system.equipado = true;
      } else {
        itemData.system.equipado = false;
      }
      return this.actor.createEmbeddedDocuments("Item", [itemData]);
    }

    // Objetos de Bandolera / Inventario
    return this.actor.createEmbeddedDocuments("Item", [itemData]);
  }

  /* -------------------------------------------- */
  /*  Acciones de la ficha                        */
  /* -------------------------------------------- */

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

  static async _onSetResourcePip(_event, target) {
    const resource = target.dataset.resource;
    const index = Number(target.dataset.index);
    const current = Number(this.actor.system[resource]?.value ?? 0);
    const nextValue = current === index ? index - 1 : index;
    await this.actor.setResource(resource, nextValue);
  }

  static async _onSetAttributePip(_event, target) {
    const attrKey = target.dataset.attribute;
    const index = Number(target.dataset.index);
    const current = this.actor.getAttributeValue(attrKey);
    const nextValue = current === index ? index - 1 : index;
    await this.actor.setAttributeTarget(attrKey, nextValue);
  }

  static async _onSetItemPip(_event, target) {
    const itemId = target.dataset.itemId;
    const field = target.dataset.field;
    const maxField = target.dataset.maxField;
    const index = Number(target.dataset.index);
    const item = this.actor.items.get(itemId);
    if (!item) return;
    const current = Number(foundry.utils.getProperty(item.system, field) ?? 0);
    const nextValue = current === index ? index - 1 : index;
    await item.setPipValue(field, maxField, nextValue);
  }

  static async _onRollAttribute(_event, target) {
    const atributo = target.dataset.attribute || "destreza";
    await BloodstoneDialogs.openActionRoll(this.actor, { atributo });
  }

  static async _onRollWeapon(_event, target) {
    const mode = target.dataset.mode || "base";
    const weapon = this.actor.items.get(target.dataset.itemId) ?? this.actor.armaTrucoEquipada;
    if (!weapon) return;
    await BloodstoneDialogs.openActionRoll(this.actor, { atributo: "destreza", weapon, mode });
  }

  static async _onRollFirearm(_event, target) {
    const action = target.dataset.fireAction || "bloquear";
    const weapon = this.actor.items.get(target.dataset.itemId) ?? this.actor.armaFuegoEquipada;
    await BloodstoneDialogs.openFirearmRoll(this.actor, weapon, action);
  }

  static async _onRollReload(_event, target) {
    const weapon = this.actor.items.get(target.dataset.itemId) ?? this.actor.armaFuegoEquipada;
    await BloodstoneDialogs.openReloadDialog(this.actor, weapon);
  }

  static async _onRollResistance() {
    await BloodstoneDialogs.openResistanceRoll(this.actor);
  }

  static async _onRestoreAguante() {
    await this.actor.restoreAguante({ notify: true });
  }

  static async _onOpenItem(_event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    item?.sheet?.render(true);
  }

  static async _onDeleteItem(_event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    await item.delete();
  }

  static async _onEquipItem(_event, target) {
    await this.actor.equipItem(target.dataset.itemId);
  }

  static async _onCreateObjeto(_event, target) {
    const categoria = target.dataset.categoria || "inventario";
    const usaBandolera = categoria === "consumible";
    const [created] = await this.actor.createEmbeddedDocuments("Item", [
      {
        name: categoria === "consumible" ? "Nuevo consumible" : categoria === "herramienta" ? "Nueva herramienta" : "Nuevo objeto",
        type: "objeto",
        system: {
          categoria,
          usaBandolera,
          usos: { value: categoria === "inventario" ? 1 : 0, max: categoria === "inventario" ? 1 : 0 },
        },
      },
    ]);
    created?.sheet?.render(true);
  }

  static async _onUseObject(_event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;

    const auto = item.system.efectoAuto;
    if (auto === "campana") {
      return BloodstoneDialogs.openInvokeSpirits(this.actor);
    }
    if (auto === "piedraSangre") {
      this.changeTab("acciones", "primary");
      return;
    }
    if (auto === "balaPlata" && this.actor.armaFuegoEquipada) {
      return BloodstoneDialogs.openReloadDialog(this.actor, this.actor.armaFuegoEquipada);
    }

    let costText = "";
    let extraNote = "";

    if (item.system.usaBandolera) {
      if (this.actor.system.bandolera.value <= 0) {
        ui.notifications.warn(game.i18n.localize("BLOODSTONE.Notifications.SinCargasBandolera"));
        return;
      }
      await this.actor.adjustResource("bandolera", -1);
      costText = "-1 Carga de Bandolera";

      if (auto === "vialSangre") {
        const before = this.actor.system.sangre.value;
        const after = await this.actor.adjustResource("sangre", 2);
        const healed = Math.max(0, after - before);
        extraNote = `<p><strong>Efecto:</strong> Recuperas ${healed} puntos de Sangre (${after}/${this.actor.system.sangre.max}).</p>`;
      }
    } else if (item.system.usos.max > 0) {
      if (item.system.usos.value <= 0) {
        ui.notifications.warn(game.i18n.localize("BLOODSTONE.Notifications.SinUsos"));
        return;
      }
      const next = await item.adjustPipValue("usos.value", "usos.max", -1);
      costText = `Usos restantes: ${next}/${item.system.usos.max}`;
    }

    await BloodstoneChat.sendCardMessage(this.actor, {
      title: item.name,
      badge: game.i18n.localize(BLOODSTONE.CATEGORIAS_OBJETO[item.system.categoria] ?? "BLOODSTONE.Bandolera.Title"),
      cost: costText || null,
      body: `${item.system.descripcion || ""}${extraNote}`,
    });
  }

  static async _onLoadStarterKit() {
    await this.actor.cargarEquipoInicialBandolera({ silent: false });
  }

  static async _onUseCommonArmor(_event, target) {
    const atuendo = this.actor.items.get(target.dataset.itemId) ?? this.actor.atuendoEquipado;
    if (!atuendo || atuendo.system.armaduraComun.value <= 0) return;
    const rem = await atuendo.adjustPipValue("armaduraComun.value", "armaduraComun.max", -1);
    await BloodstoneChat.sendCardMessage(this.actor, {
      title: `Armadura Común — ${atuendo.name}`,
      badge: `Restante: ${rem}/${atuendo.system.armaduraComun.max}`,
      cost: "-1 Casilla de Armadura Común",
      body: "Tachas una casilla de armadura común para reducir puntos de daño físico.",
    });
  }

  static async _onUseSpecialArmor(_event, target) {
    const atuendo = this.actor.items.get(target.dataset.itemId) ?? this.actor.atuendoEquipado;
    if (!atuendo || atuendo.system.armaduraEspecial.value <= 0) return;
    const rem = await atuendo.adjustPipValue("armaduraEspecial.value", "armaduraEspecial.max", -1);
    await BloodstoneChat.sendCardMessage(this.actor, {
      title: `Armadura Especial — ${atuendo.name}`,
      badge: atuendo.system.habilidadEspecial || "Habilidad Especial",
      cost: `Armadura Especial restante: ${rem}/${atuendo.system.armaduraEspecial.max}`,
      body: atuendo.system.descripcion || `<p>Activas la habilidad especial de tu atuendo: <strong>${atuendo.system.habilidadEspecial}</strong>.</p>`,
    });
  }

  static async _onActionAyudar() {
    await BloodstoneDialogs.executeAyudar(this.actor);
  }

  static async _onActionInvocar() {
    await BloodstoneDialogs.openInvokeSpirits(this.actor);
  }

  static async _onTallerRezar() {
    await BloodstoneDialogs.openTallerPrayer(this.actor);
  }

  static async _onTallerReparar() {
    await BloodstoneDialogs.executeTallerReparar(this.actor);
  }

  static async _onTallerReponer() {
    await BloodstoneDialogs.executeTallerReponer(this.actor);
  }

  static async _onTallerAltar() {
    await BloodstoneDialogs.openTallerAltar(this.actor);
  }

  static async _onTallerReset() {
    await this.actor.update({
      "system.taller.visitado": false,
      "system.taller.accionesRestantes": 2,
    });
  }
}
