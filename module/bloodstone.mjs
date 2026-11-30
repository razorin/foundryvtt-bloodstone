import { BLOODSTONE } from "./config.mjs";
import * as dataModels from "./data/_module.mjs";
import { BloodstoneActor } from "./documents/actor.mjs";
import { BloodstoneItem } from "./documents/item.mjs";
import { BloodstoneCazadorSheet } from "./sheets/actor-cazador-sheet.mjs";
import { BloodstoneItemSheet } from "./sheets/item-sheet.mjs";
import { BloodstoneRoller } from "./dice/roller.mjs";
import { BloodstoneDialogs } from "./dice/dialogs.mjs";
import { BloodstoneChat } from "./dice/chat.mjs";
import { registerHandlebarsHelpers } from "./helpers/handlebars.mjs";

Hooks.once("init", async () => {
  console.log("Bloodstone | Inicializando sistema nativo para Foundry VTT v14");

  CONFIG.BLOODSTONE = BLOODSTONE;

  game.bloodstone = {
    BloodstoneActor,
    BloodstoneItem,
    BloodstoneRoller,
    BloodstoneDialogs,
    BloodstoneChat,
  };

  // Document classes
  CONFIG.Actor.documentClass = BloodstoneActor;
  CONFIG.Item.documentClass = BloodstoneItem;

  // TypeDataModels (Foundry v14 native)
  CONFIG.Actor.dataModels = {
    cazador: dataModels.CazadorData,
  };

  CONFIG.Item.dataModels = {
    origen: dataModels.OrigenData,
    recuerdo: dataModels.RecuerdoData,
    atuendo: dataModels.AtuendoData,
    armaTruco: dataModels.ArmaTrucoData,
    armaFuego: dataModels.ArmaFuegoData,
    objeto: dataModels.ObjetoData,
  };

  // Register ApplicationV2 sheets
  const { DocumentSheetConfig } = foundry.applications.apps;

  if (foundry.appv1?.sheets?.ActorSheet) {
    DocumentSheetConfig.unregisterSheet(Actor, "core", foundry.appv1.sheets.ActorSheet);
  }
  if (foundry.appv1?.sheets?.ItemSheet) {
    DocumentSheetConfig.unregisterSheet(Item, "core", foundry.appv1.sheets.ItemSheet);
  }

  DocumentSheetConfig.registerSheet(Actor, "bloodstone", BloodstoneCazadorSheet, {
    types: ["cazador"],
    makeDefault: true,
    label: "BLOODSTONE.Sheet.Cazador",
  });

  DocumentSheetConfig.registerSheet(Item, "bloodstone", BloodstoneItemSheet, {
    types: ["origen", "recuerdo", "atuendo", "armaTruco", "armaFuego", "objeto"],
    makeDefault: true,
    label: "BLOODSTONE.Sheet.Item",
  });

  registerHandlebarsHelpers();

  await foundry.applications.handlebars.loadTemplates([
    "systems/bloodstone/templates/actor/cazador-header.hbs",
    "systems/bloodstone/templates/actor/cazador-tabs.hbs",
    "systems/bloodstone/templates/actor/cazador-caceria.hbs",
    "systems/bloodstone/templates/actor/cazador-inventario.hbs",
    "systems/bloodstone/templates/actor/cazador-acciones.hbs",
    "systems/bloodstone/templates/actor/cazador-notas.hbs",
    "systems/bloodstone/templates/item/item-header.hbs",
    "systems/bloodstone/templates/item/item-body.hbs",
    "systems/bloodstone/templates/dialogs/action-roll.hbs",
    "systems/bloodstone/templates/dialogs/resistance-roll.hbs",
    "systems/bloodstone/templates/dialogs/firearm-roll.hbs",
    "systems/bloodstone/templates/dialogs/reload-roll.hbs",
    "systems/bloodstone/templates/dialogs/invoke-spirits.hbs",
    "systems/bloodstone/templates/dialogs/taller-prayer.hbs",
    "systems/bloodstone/templates/chat/roll-action.hbs",
    "systems/bloodstone/templates/chat/roll-resistance.hbs",
    "systems/bloodstone/templates/chat/roll-firearm.hbs",
    "systems/bloodstone/templates/chat/roll-reload.hbs",
    "systems/bloodstone/templates/chat/roll-prayer.hbs",
    "systems/bloodstone/templates/chat/action-card.hbs",
  ]);
});
