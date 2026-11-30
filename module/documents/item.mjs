import { BLOODSTONE } from "../config.mjs";

export class BloodstoneItem extends Item {
  /** @override */
  async _preCreate(data, options, user) {
    const allowed = await super._preCreate(data, options, user);
    if (allowed === false) return false;

    if (!data.img || data.img === "icons/svg/item-bag.svg") {
      const defaultIcon = BLOODSTONE.DEFAULT_ICONS[data.type] ?? BLOODSTONE.DEFAULT_ICONS.objeto;
      this.updateSource({ img: defaultIcon });
    }
  }

  async setPipValue(fieldPath, maxPath, value) {
    const max = Number(foundry.utils.getProperty(this.system, maxPath) ?? 0);
    const clamped = Math.clamp(Number(value), 0, max);
    await this.update({ [`system.${fieldPath}`]: clamped });
    return clamped;
  }

  async adjustPipValue(fieldPath, maxPath, delta) {
    const current = Number(foundry.utils.getProperty(this.system, fieldPath) ?? 0);
    return this.setPipValue(fieldPath, maxPath, current + Number(delta));
  }
}
