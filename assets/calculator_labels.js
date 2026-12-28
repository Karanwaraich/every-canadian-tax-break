// Run before the calculators remove old bookmark parameters, then wait for their forms to hydrate.
// Only field names are inspected from the address. No values are copied or persisted.
(() => {
  'use strict';
  const forms = [...document.querySelectorAll('form[data-calculator],form[data-plan],form[data-benefit]')];
  if (!forms.length) return;

  function restoredKeys(url) {
    const names = new Set();
    for (const part of [url.search, url.hash]) {
      if (!part) continue;
      for (const name of new URLSearchParams(part.slice(1)).keys()) names.add(name);
    }
    return names;
  }
  const restored = restoredKeys(window.location);
  const fr = document.documentElement.lang.startsWith('fr');
  const t = (en, french) => fr ? french : en;

  function mount(form, index) {
    const group = form.querySelector('fieldset.tool-inputs');
    const legend = group?.querySelector('legend');
    if (!legend || form.hidden || group.querySelector('.calc-labels')) return;
    const fields = [...group.querySelectorAll('input[type="text"][name]')].filter(field =>
      // The submission year is today's year, not a hypothetical input.
      !(form.dataset.benefit === 'adjustment' && field.name === 'submitted'));
    if (!fields.length) return;

    const edited = new Set();
    const row = document.createElement('div');
    row.className = 'calc-labels';
    const caption = document.createElement('span');
    caption.setAttribute('role','status');
    caption.setAttribute('aria-atomic','true');
    const hint = document.createElement('span');
    hint.id = 'calc-example-hint-' + index;
    hint.hidden = true;
    hint.textContent = t('Example value. Enter your own number.', 'Valeur donnée en exemple. Inscrivez votre chiffre.');
    const button = document.createElement('button');
    button.type = 'button';
    row.append(caption,button,hint);
    legend.after(row);

    function mark(field, isSample) {
      if (field.hasAttribute('data-calc-example') === isSample) return;
      const desc = (field.getAttribute('aria-describedby') || '').split(/\s+/).filter(id => id && id !== hint.id);
      if (isSample) {
        field.setAttribute('data-calc-example','');
        desc.push(hint.id);
      } else field.removeAttribute('data-calc-example');
      if (desc.length) field.setAttribute('aria-describedby',desc.join(' '));
      else field.removeAttribute('aria-describedby');
    }
    const visible = field => !field.disabled && !field.closest('[hidden]');
    let examples = [], previous = null;
    function refresh() {
      examples = [];
      let total = 0;
      for (const field of fields) {
        const shown = visible(field);
        if (shown) total++;
        const sample = shown && !edited.has(field) && !restored.has(field.name) &&
          field.value !== '' && field.value === field.defaultValue;
        mark(field,sample);
        if (sample) examples.push(field);
      }
      const count = examples.length;
      row.hidden = !count;
      if (!count) return;
      const all = count === total;
      const label = all ? t('Example numbers','Valeurs d’exemple') : count === 1 ?
        t('1 example left','1 exemple restant') : count + t(' examples left',' exemples restants');
      // Keep the live status quiet while typing in a field that is already personal.
      if (caption.textContent !== label) caption.textContent = label;
      button.textContent = all ? t('Use my numbers','Entrer mes chiffres') : t('Edit next','Modifier');
    }
    function changed(e) {
      if (fields.includes(e.target)) edited.add(e.target);
      refresh();
    }
    button.addEventListener('click',() => {
      refresh();
      if (!examples.length) return;
      const field = examples[(examples.indexOf(previous)+1) % examples.length];
      previous = field;
      field.focus();
      field.select();
    });
    // Conditional fields are enabled by the calculator's earlier listeners.
    form.addEventListener('input',changed);
    form.addEventListener('change',changed);
    document.addEventListener('readerprovincechange',refresh);
    window.addEventListener('pageshow',refresh);
    window.addEventListener('hashchange',e => {
      // Newer calculators have already stripped input fragments by now.
      const keys = restoredKeys(e.newURL ? new URL(e.newURL) : window.location);
      for (const field of fields) if (keys.has(field.name)) edited.add(field);
      refresh();
    });
    refresh();
  }
  if (document.readyState === 'complete') forms.forEach(mount);
  else document.addEventListener('DOMContentLoaded',() => forms.forEach(mount),{once:true});
})();
