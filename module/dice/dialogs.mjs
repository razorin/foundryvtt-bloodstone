import { BLOODSTONE } from "../config.mjs";
import { BloodstoneRoller } from "./roller.mjs";
import { BloodstoneChat } from "./chat.mjs";

const { DialogV2 } = foundry.applications.api;
const { renderTemplate } = foundry.applications.handlebars;

function buildNumberOptions(min, max, selected = 0) {
  const opts = [];
  for (let i = min; i <= max; i++) {
    opts.push({
      value: i,
      label: i > 0 && min < 0 ? `+${i}` : `${i}`,
      selected: i === selected,
    });
  }
  return opts;
}

export class BloodstoneDialogs {
  /* -------------------------------------------- */
  /*  Tirada de Acción y Arma con Truco           */
  /* -------------------------------------------- */

  static async openActionRoll(actor, { atributo = "destreza", weapon = null, mode = null } = {}) {
    const isWeapon = Boolean(weapon && mode);
    const weaponCost = isWeapon
      ? Number(mode === "alternativa" ? weapon.system.costeAlternativa : weapon.system.costeBase)
      : 0;
    const currentAguante = Number(actor.system.aguante.value);

    if (isWeapon && currentAguante < weaponCost) {
      ui.notifications.warn(game.i18n.localize("BLOODSTONE.Notifications.SinAguante"));
      return null;
    }

    const extraAguanteMax = Math.max(0, currentAguante - weaponCost);
    const currentSangre = Number(actor.system.sangre.value);
    const allowBlood = !isWeapon || Boolean(weapon.system.puedeImbuirSangre);

    const atuendo = actor.atuendoEquipado;
    const specialArmorAvailable = Boolean(atuendo && atuendo.system.armaduraEspecial.value > 0);
    const specialArmorAttr = specialArmorAvailable ? atuendo.system.bonoAtributo : "";

    const atributosData = {
      destreza: actor.getAttributeValue("destreza"),
      ingenio: actor.getAttributeValue("ingenio"),
      voluntad: actor.getAttributeValue("voluntad"),
    };

    const weaponModeLabel = isWeapon
      ? mode === "alternativa"
        ? `Forma Alternativa (${weapon.system.formaAlternativaNombre || "Alternativa"})`
        : `Forma Base (${weapon.system.formaBaseNombre || "Base"})`
      : null;

    const defaultEfecto = isWeapon && mode === "alternativa" ? "excelente" : "estandar";

    const content = await renderTemplate(
      "systems/bloodstone/templates/dialogs/action-roll.hbs",
      {
        isWeapon,
        weaponName: weapon?.name ?? "",
        weaponModeLabel,
        weaponCost,
        weaponTrait: weapon?.system.rasgoEspecial ?? "",
        atributoSelected: atributo,
        atributos: [
          { key: "destreza", label: "Destreza", value: atributosData.destreza, selected: atributo === "destreza" },
          { key: "ingenio", label: "Ingenio", value: atributosData.ingenio, selected: atributo === "ingenio" },
          { key: "voluntad", label: "Voluntad", value: atributosData.voluntad, selected: atributo === "voluntad" },
        ],
        aguanteOptions: buildNumberOptions(0, extraAguanteMax, 0),
        allowBlood,
        sangreOptions: buildNumberOptions(0, currentSangre, 0),
        situaciones: Object.entries(BLOODSTONE.SITUACIONES).map(([key, cfg]) => ({
          key,
          label: cfg.label,
          selected: key === "arriesgada",
        })),
        efectos: Object.entries(BLOODSTONE.EFECTOS).map(([key, label]) => ({
          key,
          label,
          selected: key === defaultEfecto,
        })),
        modificadorOptions: buildNumberOptions(-4, 4, 0),
        specialArmorAvailable,
        specialArmorAttr,
        specialArmorName: atuendo?.name ?? "",
        specialArmorDesc: atuendo?.system.habilidadEspecial ?? "",
        showSpecialArmorInitial: specialArmorAvailable && specialArmorAttr === atributo,
      }
    );

    const dialogTitle = isWeapon
      ? `${weapon.name} — ${mode === "alternativa" ? "Forma Alternativa" : "Forma Base"}`
      : `Tirada de ${game.i18n.localize(BLOODSTONE.ATRIBUTOS[atributo]?.label ?? "BLOODSTONE.Attributes.Destreza")}`;

    return DialogV2.wait({
      window: { title: dialogTitle, icon: "fas fa-dice-d6" },
      classes: ["bloodstone", "bloodstone-dialog"],
      content,
      render: (_event, dialog) => {
        const root = dialog.element;
        const form = root.querySelector("form");
        if (!form) return;

        const updatePreview = () => {
          const selectedAttr = form.elements.atributo.value;
          const attrDice = atributosData[selectedAttr] ?? 0;
          const extraAguante = Number(form.elements.aguanteExtra?.value ?? 0);
          const sangreDice = Number(form.elements.sangre?.value ?? 0);
          const modDice = Number(form.elements.modificador?.value ?? 0);
          const ayudaDice = form.elements.ayuda?.checked ? 1 : 0;

          const specialRow = root.querySelector("[data-special-armor-row]");
          const specialInput = form.elements.usarArmaduraEspecial;
          let specialDice = 0;
          if (specialRow && specialInput) {
            const matches = specialArmorAvailable && specialArmorAttr === selectedAttr;
            specialRow.hidden = !matches;
            if (!matches) specialInput.checked = false;
            if (specialInput.checked) specialDice = 1;
          }

          const total = attrDice + extraAguante + sangreDice + modDice + ayudaDice + specialDice;
          const poolEl = root.querySelector("[data-pool-total]");
          const zeroEl = root.querySelector("[data-pool-zero]");
          if (poolEl) poolEl.textContent = `${total}d6`;
          if (zeroEl) zeroEl.hidden = total > 0;
        };

        form.addEventListener("change", updatePreview);
        updatePreview();
      },
      buttons: [
        {
          action: "roll",
          label: game.i18n.localize("BLOODSTONE.Rolls.Lanzar"),
          icon: "fas fa-dice-d6",
          default: true,
          callback: async (_event, _button, dialog) => {
            const form = dialog.element.querySelector("form");
            const atributoKey = form.elements.atributo.value;
            const extraAguante = Number(form.elements.aguanteExtra?.value ?? 0);
            const sangreSpent = Number(form.elements.sangre?.value ?? 0);
            const situacion = form.elements.situacion.value;
            const efecto = form.elements.efecto.value;
            const modificador = Number(form.elements.modificador.value ?? 0);
            const ayuda = Boolean(form.elements.ayuda?.checked);
            const usarArmaduraEspecial = Boolean(form.elements.usarArmaduraEspecial?.checked);

            const attrDice = atributosData[atributoKey] ?? 0;
            const totalDice =
              attrDice +
              extraAguante +
              sangreSpent +
              modificador +
              (ayuda ? 1 : 0) +
              (usarArmaduraEspecial ? 1 : 0);

            const { roll, results, zeroMode } = await BloodstoneRoller.rollPool(totalDice);

            const totalAguanteCost = weaponCost + extraAguante;
            if (totalAguanteCost > 0) {
              await actor.adjustResource("aguante", -totalAguanteCost);
            }
            if (sangreSpent > 0) {
              await actor.adjustResource("sangre", -sangreSpent);
            }
            if (usarArmaduraEspecial && atuendo) {
              await atuendo.adjustPipValue("armaduraEspecial.value", "armaduraEspecial.max", -1);
            }

            const breakdown = [
              { label: game.i18n.localize(BLOODSTONE.ATRIBUTOS[atributoKey].label), value: `${attrDice}d` },
            ];
            if (extraAguante > 0) breakdown.push({ label: "Aguante (Perseverar)", value: `+${extraAguante}d` });
            if (weaponCost > 0) breakdown.push({ label: "Coste Arma", value: `-${weaponCost} Aguante` });
            if (sangreSpent > 0) breakdown.push({ label: "Imbuir Sangre", value: `+${sangreSpent}d` });
            if (ayuda) breakdown.push({ label: "Ayuda", value: "+1d" });
            if (usarArmaduraEspecial) breakdown.push({ label: "Armadura Especial", value: "+1d" });
            if (modificador !== 0) breakdown.push({ label: "Modificador", value: `${modificador > 0 ? "+" : ""}${modificador}d` });

            await BloodstoneChat.renderActionRoll(actor, {
              roll,
              results,
              zeroMode,
              atributoKey,
              situacion,
              efecto,
              weaponName: isWeapon ? weapon.name : null,
              weaponModeLabel,
              weaponTrait: isWeapon ? weapon.system.rasgoEspecial : null,
              breakdown,
            });
            return true;
          },
        },
        {
          action: "cancel",
          label: game.i18n.localize("BLOODSTONE.Rolls.Cancelar"),
          icon: "fas fa-times",
        },
      ],
    });
  }

  /* -------------------------------------------- */
  /*  Tirada de Resistencia (todo el Aguante)     */
  /* -------------------------------------------- */

  static async openResistanceRoll(actor) {
    const aguanteDisponible = Number(actor.system.aguante.value);

    const content = await renderTemplate(
      "systems/bloodstone/templates/dialogs/resistance-roll.hbs",
      {
        aguanteDisponible,
        aguanteMax: actor.system.aguante.max,
        modificadorOptions: buildNumberOptions(-4, 4, 0),
      }
    );

    return DialogV2.wait({
      window: { title: "Tirada de Resistencia", icon: "fas fa-shield-alt" },
      classes: ["bloodstone", "bloodstone-dialog"],
      content,
      render: (_event, dialog) => {
        const root = dialog.element;
        const form = root.querySelector("form");
        if (!form) return;

        const updatePreview = () => {
          const mod = Number(form.elements.modificador.value ?? 0);
          const total = aguanteDisponible + mod;
          const poolEl = root.querySelector("[data-pool-total]");
          const zeroEl = root.querySelector("[data-pool-zero]");
          if (poolEl) poolEl.textContent = `${total}d6`;
          if (zeroEl) zeroEl.hidden = total > 0;
        };

        form.addEventListener("change", updatePreview);
        updatePreview();
      },
      buttons: [
        {
          action: "roll",
          label: game.i18n.localize("BLOODSTONE.Rolls.Lanzar"),
          icon: "fas fa-dice-d6",
          default: true,
          callback: async (_event, _button, dialog) => {
            const form = dialog.element.querySelector("form");
            const modificador = Number(form.elements.modificador.value ?? 0);
            const reponerAguante = Boolean(form.elements.reponerAguante?.checked);

            const totalDice = aguanteDisponible + modificador;
            const { roll, results, zeroMode } = await BloodstoneRoller.rollPool(totalDice);
            const evaluation = BloodstoneRoller.evaluateResistance(results, zeroMode);

            let sangreRecuperada = false;
            if (evaluation.resistanceTier === "perfecto" && actor.system.sangre.value < actor.system.sangre.max) {
              await actor.adjustResource("sangre", 1);
              sangreRecuperada = true;
            }

            if (reponerAguante) {
              await actor.restoreAguante();
            } else if (aguanteDisponible > 0) {
              await actor.setResource("aguante", 0);
            }

            const breakdown = [{ label: "Aguante disponible", value: `${aguanteDisponible}d` }];
            if (modificador !== 0) {
              breakdown.push({ label: "Modificador", value: `${modificador > 0 ? "+" : ""}${modificador}d` });
            }

            await BloodstoneChat.renderResistanceRoll(actor, {
              roll,
              results,
              zeroMode,
              sangreRecuperada,
              aguanteRepuesto: reponerAguante,
              breakdown,
            });
            return true;
          },
        },
        {
          action: "cancel",
          label: game.i18n.localize("BLOODSTONE.Rolls.Cancelar"),
          icon: "fas fa-times",
        },
      ],
    });
  }

  /* -------------------------------------------- */
  /*  Arma de Fuego: Bloquear / Aturdir           */
  /* -------------------------------------------- */

  static async openFirearmRoll(actor, weapon, action = "bloquear") {
    if (!weapon) {
      ui.notifications.warn(game.i18n.localize("BLOODSTONE.Notifications.SinArmaFuego"));
      return null;
    }

    const costPerDie = Number(action === "bloquear" ? weapon.system.costeBloqueo : weapon.system.costeAturdir);
    const target = Number(action === "bloquear" ? weapon.system.bloqueo : weapon.system.aturdir);
    const currentBalas = Number(weapon.system.balas.value);

    if (currentBalas < costPerDie) {
      ui.notifications.warn(game.i18n.localize("BLOODSTONE.Notifications.SinBalas"));
      return null;
    }

    const maxSteps = Math.floor(currentBalas / costPerDie);
    const balasOptions = [];
    for (let step = 1; step <= maxSteps; step++) {
      const bullets = step * costPerDie;
      balasOptions.push({
        value: bullets,
        label: `${bullets} ${bullets === 1 ? "bala" : "balas"} (${step}d)`,
        selected: step === 1,
      });
    }

    const actionLabel = action === "bloquear" ? "Bloquear" : "Aturdir";

    const content = await renderTemplate(
      "systems/bloodstone/templates/dialogs/firearm-roll.hbs",
      {
        weaponName: weapon.name,
        actionLabel,
        target: `${target}+`,
        costPerDie,
        balasOptions,
        modificadorOptions: buildNumberOptions(-4, 4, 0),
      }
    );

    return DialogV2.wait({
      window: { title: `${weapon.name} — ${actionLabel}`, icon: "fas fa-crosshairs" },
      classes: ["bloodstone", "bloodstone-dialog"],
      content,
      render: (_event, dialog) => {
        const root = dialog.element;
        const form = root.querySelector("form");
        if (!form) return;

        const updatePreview = () => {
          const bullets = Number(form.elements.balas.value ?? 0);
          const mod = Number(form.elements.modificador.value ?? 0);
          const total = Math.floor(bullets / costPerDie) + mod;
          const poolEl = root.querySelector("[data-pool-total]");
          const zeroEl = root.querySelector("[data-pool-zero]");
          if (poolEl) poolEl.textContent = `${total}d6`;
          if (zeroEl) zeroEl.hidden = total > 0;
        };

        form.addEventListener("change", updatePreview);
        updatePreview();
      },
      buttons: [
        {
          action: "roll",
          label: game.i18n.localize("BLOODSTONE.Rolls.Lanzar"),
          icon: "fas fa-dice-d6",
          default: true,
          callback: async (_event, _button, dialog) => {
            const form = dialog.element.querySelector("form");
            const bulletsSpent = Number(form.elements.balas.value ?? 0);
            const modificador = Number(form.elements.modificador.value ?? 0);
            const diceFromBullets = Math.floor(bulletsSpent / costPerDie);
            const totalDice = diceFromBullets + modificador;

            const { roll, results, zeroMode } = await BloodstoneRoller.rollPool(totalDice);
            await weapon.adjustPipValue("balas.value", "balas.max", -bulletsSpent);

            const breakdown = [
              { label: "Balas gastadas", value: `${bulletsSpent} (${diceFromBullets}d)` },
              { label: "Objetivo", value: `${target}+` },
            ];
            if (modificador !== 0) {
              breakdown.push({ label: "Modificador", value: `${modificador > 0 ? "+" : ""}${modificador}d` });
            }

            await BloodstoneChat.renderFirearmRoll(actor, {
              roll,
              results,
              zeroMode,
              weaponName: weapon.name,
              action,
              target,
              breakdown,
            });
            return true;
          },
        },
        {
          action: "cancel",
          label: game.i18n.localize("BLOODSTONE.Rolls.Cancelar"),
          icon: "fas fa-times",
        },
      ],
    });
  }

  /* -------------------------------------------- */
  /*  Arma de Fuego: Recargar                     */
  /* -------------------------------------------- */

  static async openReloadDialog(actor, weapon) {
    if (!weapon) {
      ui.notifications.warn(game.i18n.localize("BLOODSTONE.Notifications.SinArmaFuego"));
      return null;
    }

    const currentBandolera = Number(actor.system.bandolera.value);
    const currentSangre = Number(actor.system.sangre.value);
    const bonoOrigen = Number(actor.origen?.system.bonoRecarga ?? 0);
    const origenNombre = actor.origen?.name ?? "";

    const defaultBandolera = currentBandolera > 0 ? 1 : 0;
    const defaultSangre = currentBandolera === 0 && currentSangre > 0 ? 1 : 0;

    const content = await renderTemplate(
      "systems/bloodstone/templates/dialogs/reload-roll.hbs",
      {
        weaponName: weapon.name,
        balasActuales: weapon.system.balas.value,
        balasMax: weapon.system.balas.max,
        bandoleraOptions: buildNumberOptions(0, currentBandolera, defaultBandolera),
        sangreOptions: buildNumberOptions(0, currentSangre, defaultSangre),
        bonoOrigen,
        origenNombre,
        modificadorOptions: buildNumberOptions(-4, 4, 0),
      }
    );

    return DialogV2.wait({
      window: { title: `Recargar — ${weapon.name}`, icon: "fas fa-sync-alt" },
      classes: ["bloodstone", "bloodstone-dialog"],
      content,
      render: (_event, dialog) => {
        const root = dialog.element;
        const form = root.querySelector("form");
        if (!form) return;

        const updatePreview = () => {
          const balasPlata = Number(form.elements.balasPlata.value ?? 0);
          const sangre = Number(form.elements.sangre.value ?? 0);
          const mod = Number(form.elements.modificador.value ?? 0);
          const total = balasPlata + sangre + bonoOrigen + mod;
          const poolEl = root.querySelector("[data-pool-total]");
          const zeroEl = root.querySelector("[data-pool-zero]");
          if (poolEl) poolEl.textContent = `${total}d6`;
          if (zeroEl) zeroEl.hidden = total > 0;
        };

        form.addEventListener("change", updatePreview);
        updatePreview();
      },
      buttons: [
        {
          action: "roll",
          label: game.i18n.localize("BLOODSTONE.Rolls.Lanzar"),
          icon: "fas fa-dice-d6",
          default: true,
          callback: async (_event, _button, dialog) => {
            const form = dialog.element.querySelector("form");
            const balasPlata = Number(form.elements.balasPlata.value ?? 0);
            const sangre = Number(form.elements.sangre.value ?? 0);
            const modificador = Number(form.elements.modificador.value ?? 0);

            if (balasPlata === 0 && sangre === 0 && bonoOrigen === 0 && modificador <= 0) {
              ui.notifications.warn(game.i18n.localize("BLOODSTONE.Notifications.SinRecursosRecarga"));
              return false;
            }

            const totalDice = balasPlata + sangre + bonoOrigen + modificador;
            const { roll, results, zeroMode } = await BloodstoneRoller.rollPool(totalDice);
            const { bulletsRecovered } = BloodstoneRoller.evaluateReload(results, zeroMode);

            if (balasPlata > 0) await actor.adjustResource("bandolera", -balasPlata);
            if (sangre > 0) await actor.adjustResource("sangre", -sangre);

            const before = Number(weapon.system.balas.value);
            const after = await weapon.adjustPipValue("balas.value", "balas.max", bulletsRecovered);
            const bulletsActualAdded = Math.max(0, after - before);

            const breakdown = [];
            if (balasPlata > 0) breakdown.push({ label: "Balas de plata", value: `${balasPlata}d` });
            if (sangre > 0) breakdown.push({ label: "Sangre", value: `${sangre}d` });
            if (bonoOrigen > 0) breakdown.push({ label: origenNombre || "Origen", value: `+${bonoOrigen}d` });
            if (modificador !== 0) breakdown.push({ label: "Modificador", value: `${modificador > 0 ? "+" : ""}${modificador}d` });

            await BloodstoneChat.renderReloadRoll(actor, {
              roll,
              results,
              zeroMode,
              weaponName: weapon.name,
              bulletsRecovered,
              bulletsActualAdded,
              breakdown,
            });
            return true;
          },
        },
        {
          action: "cancel",
          label: game.i18n.localize("BLOODSTONE.Rolls.Cancelar"),
          icon: "fas fa-times",
        },
      ],
    });
  }

  /* -------------------------------------------- */
  /*  Acciones Especiales y El Taller             */
  /* -------------------------------------------- */

  static async executeAyudar(actor) {
    if (actor.system.aguante.value < 2) {
      ui.notifications.warn(game.i18n.localize("BLOODSTONE.Notifications.SinAguante"));
      return;
    }
    await actor.adjustResource("aguante", -2);
    await BloodstoneChat.sendCardMessage(actor, {
      title: "Acción Especial — Ayudar",
      badge: "+1d a un aliado",
      cost: "-2 Aguante",
      body: "Intervienes para ayudar a otro cazador en su tirada de acción, otorgándole +1d. También te expones a las consecuencias.",
    });
  }

  static async openInvokeSpirits(actor) {
    const lucidez = Number(actor.system.lucidez.value);
    if (lucidez < 1) {
      ui.notifications.warn(game.i18n.localize("BLOODSTONE.Notifications.SinLucidez"));
      return null;
    }

    const content = await renderTemplate(
      "systems/bloodstone/templates/dialogs/invoke-spirits.hbs",
      {
        lucidezOptions: buildNumberOptions(1, lucidez, 1),
        preguntas: BLOODSTONE.PREGUNTAS_ESPIRITUS,
      }
    );

    return DialogV2.wait({
      window: { title: "Invocar Espíritus", icon: "fas fa-bell" },
      classes: ["bloodstone", "bloodstone-dialog"],
      content,
      buttons: [
        {
          action: "invoke",
          label: "Tañer Campana",
          icon: "fas fa-bell",
          default: true,
          callback: async (_event, _button, dialog) => {
            const form = dialog.element.querySelector("form");
            const gasto = Number(form.elements.lucidez.value ?? 1);
            const checked = Array.from(form.querySelectorAll('input[name="pregunta"]:checked')).map((el) => el.value);

            await actor.adjustResource("lucidez", -gasto);
            await BloodstoneChat.sendCardMessage(actor, {
              title: "Invocar Espíritus",
              badge: `${gasto} ${gasto === 1 ? "pregunta" : "preguntas"}`,
              cost: `-${gasto} Lucidez`,
              body: "Tañes tu campana espiritual para invocar a un espíritu de otro mundo.",
              list: checked.length ? checked : null,
            });
            return true;
          },
        },
        {
          action: "cancel",
          label: game.i18n.localize("BLOODSTONE.Rolls.Cancelar"),
          icon: "fas fa-times",
        },
      ],
    });
  }

  static async openTallerPrayer(actor) {
    const lowest = actor.getLowestAttribute();

    const content = await renderTemplate(
      "systems/bloodstone/templates/dialogs/taller-prayer.hbs",
      {
        lowestLabel: lowest.label,
        lowestValue: lowest.value,
        modificadorOptions: buildNumberOptions(-4, 4, 0),
      }
    );

    return DialogV2.wait({
      window: { title: "Rezar ante la Tumba del Primer Cazador", icon: "fas fa-cross" },
      classes: ["bloodstone", "bloodstone-dialog"],
      content,
      buttons: [
        {
          action: "pray",
          label: game.i18n.localize("BLOODSTONE.Rolls.Lanzar"),
          icon: "fas fa-dice-d6",
          default: true,
          callback: async (_event, _button, dialog) => {
            const form = dialog.element.querySelector("form");
            const modificador = Number(form.elements.modificador.value ?? 0);
            const totalDice = lowest.value + modificador;

            const { roll, results, zeroMode } = await BloodstoneRoller.rollPool(totalDice);
            const evaluation = BloodstoneRoller.evaluatePool(results, zeroMode);
            const prayerCfg = BLOODSTONE.PLEGARIA_TALLER[evaluation.outcome];

            if (prayerCfg.sangre === "full") {
              await actor.setResource("sangre", actor.system.sangre.max);
            } else {
              await actor.adjustResource("sangre", prayerCfg.sangre);
            }
            await this._consumeTallerAction(actor);

            const breakdown = [{ label: lowest.label, value: `${lowest.value}d` }];
            if (modificador !== 0) {
              breakdown.push({ label: "Modificador", value: `${modificador > 0 ? "+" : ""}${modificador}d` });
            }

            await BloodstoneChat.renderPrayerRoll(actor, {
              roll,
              results,
              zeroMode,
              lowestAttrLabel: lowest.label,
              breakdown,
            });
            return true;
          },
        },
        {
          action: "cancel",
          label: game.i18n.localize("BLOODSTONE.Rolls.Cancelar"),
          icon: "fas fa-times",
        },
      ],
    });
  }

  static async executeTallerReparar(actor) {
    const atuendo = actor.atuendoEquipado;
    if (!atuendo) {
      ui.notifications.warn(game.i18n.localize("BLOODSTONE.Notifications.SinAtuendo"));
      return;
    }
    await atuendo.setPipValue("armaduraComun.value", "armaduraComun.max", atuendo.system.armaduraComun.max);
    await this._consumeTallerAction(actor);
    ui.notifications.info(game.i18n.localize("BLOODSTONE.Notifications.ArmaduraReparada"));
    await BloodstoneChat.sendCardMessage(actor, {
      title: "El Taller — Reparar Equipo",
      badge: atuendo.name,
      cost: "1 Acción del Taller",
      body: "Reparas tu atuendo y recuperas todas las casillas de armadura común utilizadas.",
    });
  }

  static async executeTallerReponer(actor) {
    const arma = actor.armaFuegoEquipada;
    if (!arma) {
      ui.notifications.warn(game.i18n.localize("BLOODSTONE.Notifications.SinArmaFuego"));
      return;
    }
    await arma.setPipValue("balas.value", "balas.max", arma.system.balas.max);
    await this._consumeTallerAction(actor);
    ui.notifications.info(game.i18n.localize("BLOODSTONE.Notifications.BalasRepuestas"));
    await BloodstoneChat.sendCardMessage(actor, {
      title: "El Taller — Reponer Recursos",
      badge: `${arma.name} (${arma.system.balas.max}/${arma.system.balas.max})`,
      cost: "1 Acción del Taller",
      body: "Repones toda la munición de tu arma de fuego equipada.",
    });
  }

  static async openTallerAltar(actor) {
    if (actor.system.lucidez.value < 4) {
      ui.notifications.warn(game.i18n.localize("BLOODSTONE.Notifications.SinLucidez"));
      return null;
    }

    const content = `
      <form class="bs-dialog-form">
        <p class="bs-dialog-hint">Gasta <strong>4 puntos de Lucidez</strong> para añadir un rombo permanente (+1) a un atributo.</p>
        <div class="bs-form-row">
          <label for="bs-altar-attr">Atributo a fortalecer</label>
          <select id="bs-altar-attr" name="atributo">
            <option value="destreza">Destreza (actual: ${actor.getAttributeValue("destreza")})</option>
            <option value="ingenio">Ingenio (actual: ${actor.getAttributeValue("ingenio")})</option>
            <option value="voluntad">Voluntad (actual: ${actor.getAttributeValue("voluntad")})</option>
          </select>
        </div>
      </form>
    `;

    return DialogV2.wait({
      window: { title: "Altar de las Runas Antiguas", icon: "fas fa-eye" },
      classes: ["bloodstone", "bloodstone-dialog"],
      content,
      buttons: [
        {
          action: "upgrade",
          label: "Consagrar Runa (-4 Lucidez)",
          icon: "fas fa-sparkles",
          default: true,
          callback: async (_event, _button, dialog) => {
            const attrKey = dialog.element.querySelector("form").elements.atributo.value;
            const current = actor.getAttributeValue(attrKey);
            await actor.adjustResource("lucidez", -4);
            await actor.setAttributeTarget(attrKey, current + 1);
            await this._consumeTallerAction(actor);

            const attrLabel = game.i18n.localize(BLOODSTONE.ATRIBUTOS[attrKey].label);
            ui.notifications.info(
              game.i18n.format("BLOODSTONE.Notifications.AtributoMejorado", { atributo: attrLabel })
            );
            await BloodstoneChat.sendCardMessage(actor, {
              title: "El Taller — Altar de las Runas Antiguas",
              badge: `+1 ${attrLabel}`,
              cost: "-4 Lucidez",
              body: `Las runas antiguas graban su poder en tu mente. Tu atributo de ${attrLabel} aumenta en un rombo.`,
            });
            return true;
          },
        },
        {
          action: "cancel",
          label: game.i18n.localize("BLOODSTONE.Rolls.Cancelar"),
          icon: "fas fa-times",
        },
      ],
    });
  }

  static async _consumeTallerAction(actor) {
    const remaining = Math.max(0, Number(actor.system.taller.accionesRestantes) - 1);
    await actor.update({
      "system.taller.visitado": true,
      "system.taller.accionesRestantes": remaining,
    });
  }
}
