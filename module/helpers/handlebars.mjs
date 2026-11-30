const PIP_SVGS = {
  blood: (filled) => `
    <svg class="bs-pip-svg bs-pip-blood ${filled ? "is-filled" : "is-empty"}" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.2C12 2.2 5.2 10.1 5.2 14.8C5.2 18.6 8.2 21.8 12 21.8C15.8 21.8 18.8 18.6 18.8 14.8C18.8 10.1 12 2.2 12 2.2Z"/>
    </svg>`,
  diamond: (filled) => `
    <svg class="bs-pip-svg bs-pip-diamond ${filled ? "is-filled" : "is-empty"}" viewBox="0 0 24 24" aria-hidden="true">
      <polygon points="12,2.5 21.5,12 12,21.5 2.5,12"/>
    </svg>`,
  insight: (filled) => `
    <svg class="bs-pip-svg bs-pip-insight ${filled ? "is-filled" : "is-empty"}" viewBox="0 0 24 24" aria-hidden="true">
      <polygon points="3,4.5 21,4.5 12,20.5"/>
    </svg>`,
  shield: (filled) => `
    <svg class="bs-pip-svg bs-pip-shield ${filled ? "is-filled" : "is-empty"}" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.2L20 5.3V11.6C20 16.5 16.6 20.4 12 22C7.4 20.4 4 16.5 4 11.6V5.3L12 2.2Z"/>
    </svg>`,
  hex: (filled) => `
    <svg class="bs-pip-svg bs-pip-hex ${filled ? "is-filled" : "is-empty"}" viewBox="0 0 24 24" aria-hidden="true">
      <polygon points="12,2.2 20.5,7.1 20.5,16.9 12,21.8 3.5,16.9 3.5,7.1"/>
    </svg>`,
  bullet: (filled) => `
    <svg class="bs-pip-svg bs-pip-bullet ${filled ? "is-filled" : "is-empty"}" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2C14.8 4.8 16 8.2 16 11.5V19H8V11.5C8 8.2 9.2 4.8 12 2Z"/>
      <rect x="7" y="19" width="10" height="3" rx="0.8"/>
    </svg>`,
  pouch: (filled) => `
    <svg class="bs-pip-svg bs-pip-pouch ${filled ? "is-filled" : "is-empty"}" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8.5 3.5L10 6.8H14L15.5 3.5L13.5 4.8L12 2.5L10.5 4.8Z"/>
      <path d="M8 8.2C5.2 10.4 4.2 15.2 6.2 18.8C7.6 21.2 16.4 21.2 17.8 18.8C19.8 15.2 18.8 10.4 16 8.2Z"/>
      <rect x="8.2" y="6.8" width="7.6" height="2.2" rx="1"/>
    </svg>`,
};

export function registerHandlebarsHelpers() {
  Handlebars.registerHelper("bsPipIcon", (kind, filled) => {
    const renderer = PIP_SVGS[kind] ?? PIP_SVGS.diamond;
    return new Handlebars.SafeString(renderer(Boolean(filled)));
  });

  Handlebars.registerHelper("bsEq", (a, b) => a === b);
  if (!Handlebars.helpers.eq) {
    Handlebars.registerHelper("eq", (a, b) => a === b);
  }
  if (!Handlebars.helpers.gt) {
    Handlebars.registerHelper("gt", (a, b) => Number(a) > Number(b));
  }
}

export function buildPipArray(value, max) {
  const safeMax = Math.max(0, Number(max ?? 0));
  const safeVal = Math.clamp(Number(value ?? 0), 0, safeMax);
  const pips = [];
  for (let i = 1; i <= safeMax; i++) {
    pips.push({
      index: i,
      filled: i <= safeVal,
    });
  }
  return pips;
}
