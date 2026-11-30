import { BLOODSTONE } from "../config.mjs";
import { BloodstoneRoller } from "./roller.mjs";

const { renderTemplate } = foundry.applications.handlebars;

export class BloodstoneChat {
  static async sendRollMessage(actor, roll, templatePath, templateData) {
    const content = await renderTemplate(templatePath, templateData);
    const speaker = ChatMessage.getSpeaker({ actor });
    const rollMode = game.settings.get("core", "rollMode");

    const messageData = {
      speaker,
      content,
      rolls: [roll],
      sound: CONFIG.sounds.dice,
    };
    ChatMessage.applyRollMode(messageData, rollMode);
    return ChatMessage.create(messageData);
  }

  static async sendCardMessage(actor, templateData) {
    const content = await renderTemplate(
      "systems/bloodstone/templates/chat/action-card.hbs",
      templateData
    );
    const speaker = ChatMessage.getSpeaker({ actor });
    const rollMode = game.settings.get("core", "rollMode");

    const messageData = {
      speaker,
      content,
    };
    ChatMessage.applyRollMode(messageData, rollMode);
    return ChatMessage.create(messageData);
  }

  static async renderActionRoll(actor, {
    roll,
    results,
    zeroMode,
    atributoKey,
    situacion,
    efecto,
    weaponName = null,
    weaponModeLabel = null,
    weaponTrait = null,
    breakdown = [],
  }) {
    const evaluation = BloodstoneRoller.evaluatePool(results, zeroMode);
    const situacionCfg = BLOODSTONE.SITUACIONES[situacion] ?? BLOODSTONE.SITUACIONES.arriesgada;
    const outcomeMessage = situacionCfg.outcomes[evaluation.outcome];
    const outcomeTitle = game.i18n.localize(`BLOODSTONE.Rolls.Outcomes.${evaluation.outcome}`);
    const atributoLabel = game.i18n.localize(BLOODSTONE.ATRIBUTOS[atributoKey]?.label ?? "BLOODSTONE.Attributes.Destreza");

    return this.sendRollMessage(
      actor,
      roll,
      "systems/bloodstone/templates/chat/roll-action.hbs",
      {
        title: weaponName ? `${weaponName} — ${weaponModeLabel}` : `Tirada de ${atributoLabel}`,
        subtitle: weaponName ? `Atributo: ${atributoLabel}` : "Tirada de Acción",
        outcomeClass: evaluation.outcome,
        outcomeTitle,
        situacionLabel: situacionCfg.label,
        efectoLabel: BLOODSTONE.EFECTOS[efecto] ?? efecto,
        weaponTrait,
        breakdown,
        message: outcomeMessage,
        zeroMode,
        dice: BloodstoneRoller.formatDice(results, { mode: "standard" }),
      }
    );
  }

  static async renderResistanceRoll(actor, {
    roll,
    results,
    zeroMode,
    sangreRecuperada = false,
    aguanteRepuesto = true,
    breakdown = [],
  }) {
    const evaluation = BloodstoneRoller.evaluateResistance(results, zeroMode);
    const tierCfg = BLOODSTONE.RESISTENCIA[evaluation.resistanceTier];

    return this.sendRollMessage(
      actor,
      roll,
      "systems/bloodstone/templates/chat/roll-resistance.hbs",
      {
        title: "Tirada de Resistencia",
        outcomeClass: tierCfg.cssClass,
        outcomeTitle: tierCfg.title,
        message: tierCfg.message,
        sangreRecuperada,
        aguanteRepuesto,
        breakdown,
        zeroMode,
        dice: BloodstoneRoller.formatDice(results, { mode: "standard" }),
      }
    );
  }

  static async renderFirearmRoll(actor, {
    roll,
    results,
    zeroMode,
    weaponName,
    action,
    target,
    breakdown = [],
  }) {
    const evaluation = BloodstoneRoller.evaluateFirearm(results, target, zeroMode);
    const verb = action === "bloquear" ? "bloquear" : "aturdir";
    const actionLabel = action === "bloquear" ? "Bloquear" : "Aturdir";

    return this.sendRollMessage(
      actor,
      roll,
      "systems/bloodstone/templates/chat/roll-firearm.hbs",
      {
        title: `${weaponName} — ${actionLabel}`,
        target: `${target}+`,
        outcomeClass: evaluation.success ? "success" : "fail",
        outcomeTitle: evaluation.success
          ? game.i18n.localize("BLOODSTONE.Rolls.Outcomes.fireSuccess")
          : game.i18n.localize("BLOODSTONE.Rolls.Outcomes.fireFail"),
        message: evaluation.success
          ? action === "bloquear"
            ? "Interrumpes la acción del enemigo con un disparo preciso."
            : "Aturdes al enemigo durante unos valiosos segundos."
          : `No logras ${verb} al enemigo con tu disparo.`,
        breakdown,
        zeroMode,
        dice: BloodstoneRoller.formatDice(results, { mode: "firearm", target }),
      }
    );
  }

  static async renderReloadRoll(actor, {
    roll,
    results,
    zeroMode,
    weaponName,
    bulletsRecovered,
    bulletsActualAdded,
    breakdown = [],
  }) {
    const dice = BloodstoneRoller.formatDice(results, { mode: "standard" });
    return this.sendRollMessage(
      actor,
      roll,
      "systems/bloodstone/templates/chat/roll-reload.hbs",
      {
        title: `Recarga — ${weaponName}`,
        bulletsRecovered,
        bulletsActualAdded,
        message: `Recuperas ${bulletsRecovered} ${bulletsRecovered === 1 ? "bala" : "balas"} en tu ${weaponName}.`,
        breakdown,
        zeroMode,
        dice,
      }
    );
  }

  static async renderPrayerRoll(actor, {
    roll,
    results,
    zeroMode,
    lowestAttrLabel,
    breakdown = [],
  }) {
    const evaluation = BloodstoneRoller.evaluatePool(results, zeroMode);
    const prayerCfg = BLOODSTONE.PLEGARIA_TALLER[evaluation.outcome];

    return this.sendRollMessage(
      actor,
      roll,
      "systems/bloodstone/templates/chat/roll-prayer.hbs",
      {
        title: "Tumba del Primer Cazador",
        subtitle: `Atributo más bajo: ${lowestAttrLabel}`,
        outcomeClass: prayerCfg.cssClass,
        outcomeTitle: prayerCfg.title,
        message: prayerCfg.message,
        breakdown,
        zeroMode,
        dice: BloodstoneRoller.formatDice(results, { mode: "standard" }),
      }
    );
  }
}
