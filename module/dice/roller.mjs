export class BloodstoneRoller {
  /**
   * Pure evaluation of a Bloodstone / FitD d6 pool.
   * @param {number[]} dieResults
   * @param {boolean} zeroMode
   * @returns {{ outcome: "critical"|"success"|"partial_success"|"fail", effectiveDie: number, zeroMode: boolean }}
   */
  static evaluatePool(dieResults, zeroMode = false) {
    if (!dieResults.length) {
      return { outcome: "fail", effectiveDie: 1, zeroMode };
    }

    const sorted = [...dieResults].sort((a, b) => a - b);

    if (zeroMode) {
      const lowest = sorted[0];
      let outcome = "fail";
      if (lowest === 6) outcome = "success";
      else if (lowest >= 4) outcome = "partial_success";
      return { outcome, effectiveDie: lowest, zeroMode: true };
    }

    const highest = sorted[sorted.length - 1];
    const sixCount = sorted.filter((v) => v === 6).length;

    if (sixCount >= 2) {
      return { outcome: "critical", effectiveDie: 6, zeroMode: false };
    }
    if (highest === 6) {
      return { outcome: "success", effectiveDie: 6, zeroMode: false };
    }
    if (highest >= 4) {
      return { outcome: "partial_success", effectiveDie: highest, zeroMode: false };
    }
    return { outcome: "fail", effectiveDie: highest, zeroMode: false };
  }

  /**
   * Maps a pool outcome to Bloodstone Resistance tier.
   * @param {number[]} dieResults
   * @param {boolean} zeroMode
   */
  static evaluateResistance(dieResults, zeroMode = false) {
    const base = this.evaluatePool(dieResults, zeroMode);
    const map = {
      critical: "perfecto",
      success: "bien",
      partial_success: "casi",
      fail: "mal",
    };
    return {
      ...base,
      resistanceTier: map[base.outcome],
    };
  }

  /**
   * Evaluates a firearm Block or Stun roll against a target number (4+, 5+, 6+).
   * @param {number[]} dieResults
   * @param {number} target
   * @param {boolean} zeroMode
   */
  static evaluateFirearm(dieResults, target, zeroMode = false) {
    const sorted = [...dieResults].sort((a, b) => a - b);
    const effectiveDie = zeroMode ? sorted[0] : sorted[sorted.length - 1];
    return {
      success: effectiveDie >= target,
      effectiveDie,
      target,
      zeroMode,
    };
  }

  /**
   * Evaluates a firearm Reload roll: recover bullets equal to the highest die (1-6).
   * @param {number[]} dieResults
   * @param {boolean} zeroMode
   */
  static evaluateReload(dieResults, zeroMode = false) {
    const sorted = [...dieResults].sort((a, b) => a - b);
    const effectiveDie = zeroMode ? sorted[0] : sorted[sorted.length - 1];
    return {
      bulletsRecovered: Math.max(0, Math.min(6, effectiveDie)),
      effectiveDie,
      zeroMode,
    };
  }

  /**
   * Formats individual die objects for chat templates with semantic colors.
   * @param {number[]} dieResults
   * @param {{ mode?: "standard"|"firearm", target?: number }} [options]
   */
  static formatDice(dieResults, { mode = "standard", target = 4 } = {}) {
    return dieResults.map((value) => {
      let cssClass = "fail";
      if (mode === "firearm") {
        cssClass = value >= target ? "success" : "fail";
      } else if (value === 6) {
        cssClass = "success";
      } else if (value >= 4) {
        cssClass = "partial_success";
      }
      return { value, cssClass };
    });
  }

  /**
   * Executes a Foundry Roll for the requested number of dice (with FitD zero-dice rule).
   * @param {number} diceCount
   * @returns {Promise<{ roll: Roll, results: number[], zeroMode: boolean }>}
   */
  static async rollPool(diceCount) {
    const zeroMode = diceCount <= 0;
    const formula = zeroMode ? "2d6kl" : `${diceCount}d6kh`;
    const roll = new Roll(formula);
    await roll.evaluate();
    const results = roll.dice[0]?.results?.map((r) => r.result) ?? [];
    return { roll, results, zeroMode };
  }
}
