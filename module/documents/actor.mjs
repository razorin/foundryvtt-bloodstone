import { BLOODSTONE } from "../config.mjs";

export class BloodstoneActor extends Actor {
  /** @override */
  async _preCreate(data, options, user) {
    const allowed = await super._preCreate(data, options, user);
    if (allowed === false) return false;

    const updates = {};
    if (!data.img || data.img === "icons/svg/mystery-man.svg") {
      updates.img = BLOODSTONE.DEFAULT_ICONS[data.type] ?? BLOODSTONE.DEFAULT_ICONS.cazador;
    }
    if (!data.prototypeToken) {
      updates.prototypeToken = {
        actorLink: true,
        disposition: CONST.TOKEN_DISPOSITIONS.FRIENDLY,
        bar1: { attribute: "sangre" },
        bar2: { attribute: "aguante" },
      };
    }
    if (Object.keys(updates).length) {
      this.updateSource(updates);
    }
  }

  /** @override */
  async _onCreate(data, options, userId) {
    await super._onCreate(data, options, userId);
    if (game.user.id !== userId) return;
    if (this.type !== "cazador") return;
    if (this.items.size === 0 && !options.fromCompendium && !data.items?.length) {
      await this.cargarEquipoInicialBandolera({ silent: true });
    }
  }

  /* -------------------------------------------- */
  /*  Getters de equipo activo                    */
  /* -------------------------------------------- */

  get origen() {
    return this.items.find((i) => i.type === "origen") ?? null;
  }

  get recuerdo() {
    return this.items.find((i) => i.type === "recuerdo") ?? null;
  }

  get atuendoEquipado() {
    return this.items.find((i) => i.type === "atuendo" && i.system.equipado) ?? null;
  }

  get armaTrucoEquipada() {
    return this.items.find((i) => i.type === "armaTruco" && i.system.equipado) ?? null;
  }

  get armaFuegoEquipada() {
    return this.items.find((i) => i.type === "armaFuego" && i.system.equipado) ?? null;
  }

  /* -------------------------------------------- */
  /*  Atributos                                   */
  /* -------------------------------------------- */

  getAttributeValue(key) {
    return Number(this.system.atributos?.[key]?.value ?? 0);
  }

  getLowestAttribute() {
    const keys = ["destreza", "ingenio", "voluntad"];
    let lowest = {
      key: "destreza",
      value: this.getAttributeValue("destreza"),
      label: game.i18n.localize("BLOODSTONE.Attributes.Destreza"),
    };
    for (const key of keys.slice(1)) {
      const value = this.getAttributeValue(key);
      if (value < lowest.value) {
        lowest = {
          key,
          value,
          label: game.i18n.localize(BLOODSTONE.ATRIBUTOS[key].label),
        };
      }
    }
    return lowest;
  }

  async setAttributeTarget(key, targetValue) {
    const attr = this.system.atributos?.[key];
    if (!attr) return;
    const clamped = Math.clamp(Number(targetValue), 0, attr.max);
    const hasRecuerdo = Boolean(this.recuerdo);
    if (hasRecuerdo) {
      const base = Number(attr.origenBase ?? 0);
      const newMejora = clamped - base;
      await this.update({ [`system.atributos.${key}.mejora`]: newMejora });
    } else {
      await this.update({
        [`system.atributos.${key}.base`]: clamped,
        [`system.atributos.${key}.mejora`]: 0,
      });
    }
  }

  /* -------------------------------------------- */
  /*  Recursos (Sangre, Aguante, Lucidez, Band.)  */
  /* -------------------------------------------- */

  async setResource(resourceKey, value) {
    const res = this.system[resourceKey];
    if (!res) return;
    const previous = Number(res.value);
    const clamped = Math.clamp(Number(value), 0, Number(res.max));
    await this.update({ [`system.${resourceKey}.value`]: clamped });

    if (resourceKey === "sangre" && previous > 0 && clamped === 0) {
      ui.notifications.warn(
        game.i18n.format("BLOODSTONE.Notifications.CazadorMuerto", { name: this.name })
      );
    }
    return clamped;
  }

  async adjustResource(resourceKey, delta) {
    const res = this.system[resourceKey];
    if (!res) return;
    return this.setResource(resourceKey, Number(res.value) + Number(delta));
  }

  async restoreAguante({ notify = false } = {}) {
    await this.setResource("aguante", this.system.aguante.max);
    if (notify) {
      ui.notifications.info(game.i18n.localize("BLOODSTONE.Notifications.AguanteRepuesto"));
    }
  }

  /* -------------------------------------------- */
  /*  Gestión de equipamiento híbrido             */
  /* -------------------------------------------- */

  async equipItem(itemId) {
    const item = this.items.get(itemId);
    if (!item) return;
    if (!["atuendo", "armaTruco", "armaFuego"].includes(item.type)) return;

    const updates = [];
    for (const other of this.items) {
      if (other.type === item.type && other.id !== item.id && other.system.equipado) {
        updates.push({ _id: other.id, "system.equipado": false });
      }
    }
    updates.push({ _id: item.id, "system.equipado": !item.system.equipado });
    await this.updateEmbeddedDocuments("Item", updates);
  }

  async forceEquipItem(itemId) {
    const item = this.items.get(itemId);
    if (!item) return;
    if (!["atuendo", "armaTruco", "armaFuego"].includes(item.type)) return;

    const updates = [];
    for (const other of this.items) {
      if (other.type === item.type && other.id !== item.id && other.system.equipado) {
        updates.push({ _id: other.id, "system.equipado": false });
      }
    }
    updates.push({ _id: item.id, "system.equipado": true });
    await this.updateEmbeddedDocuments("Item", updates);
  }

  async replaceSingleSlotItem(itemData) {
    const existingIds = this.items
      .filter((i) => i.type === itemData.type)
      .map((i) => i.id);

    if (existingIds.length) {
      await this.deleteEmbeddedDocuments("Item", existingIds);
    }
    return this.createEmbeddedDocuments("Item", [itemData]);
  }

  async cargarEquipoInicialBandolera({ silent = false } = {}) {
    const existingNames = new Set(
      this.items
        .filter((i) => i.type === "objeto")
        .map((i) => i.name.trim().toLowerCase())
    );
    const toCreate = BLOODSTONE.STARTER_BANDOLERA.filter(
      (entry) => !existingNames.has(entry.name.trim().toLowerCase())
    );

    if (toCreate.length) {
      await this.createEmbeddedDocuments("Item", toCreate);
    }
    if (!silent) {
      ui.notifications.info(game.i18n.localize("BLOODSTONE.Notifications.EquipoInicialCargado"));
    }
  }
}
