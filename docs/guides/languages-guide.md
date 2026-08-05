# Languages — English, O'zbekcha, Русский

The whole app runs in three languages. A picker sits in the top bar (and at the
top-right of the sign-in and sign-up pages); the choice is saved in
`localStorage` and mirrored onto `profile.language`, so it survives a reload and
follows the account. On a first visit the browser's own language is used when it
is one of the three.

The design goal for the specification behind this is
[`spec/14-localisation-uz.md`](../spec/14-localisation-uz.md). This guide is the
practical half: how the running app does it and how you change the wording.

## Where the pieces live

| File | What it is |
|---|---|
| [`assets/js/core/i18n.js`](../../assets/js/core/i18n.js) | the engine: lookup, the DOM pass, the picker, persistence |
| [`assets/js/i18n/uz.js`](../../assets/js/i18n/uz.js) | Uzbek dictionary (Latin script) |
| [`assets/js/i18n/ru.js`](../../assets/js/i18n/ru.js) | Russian dictionary |

Both dictionaries are keyed by **the English text exactly as it appears on
screen**:

```js
window.I18N_DICT.ru = {
  "Log food": "Записать еду",
  "%n clients": "%n клиентов",
};
```

## How the translation actually happens

The 30-odd view modules build their markup as template literals, so there is no
single place where a string could be wrapped in a `t()` call. Instead the
translation happens **at the DOM**: after anything renders, `i18n.js` walks the
new nodes and swaps the visible text and the human-readable attributes
(`placeholder`, `title`, `aria-label`, `alt`). A `MutationObserver` catches every
later re-render — including modals and toasts — so no module has to know the
translation layer exists.

Three consequences worth knowing:

- **A missing key is harmless.** It simply stays in English. Nothing shows a raw
  code, and nothing breaks.
- **The English original is remembered per node**, so switching language repeatedly
  always translates from the source rather than from an already-translated string.
- **Dates are not translated by dictionary.** `D.short()` / `D.long()` in
  [`state.js`](../../assets/js/core/state.js) ask the browser to format in the active
  locale, so month and weekday names decline correctly.

### `%n` — numbers inside a sentence

The app builds strings like `` `${n} clients` ``. At runtime the engine replaces
every number with `%n`, looks *that* up, and puts the numbers back in order. So
one entry covers every count:

```js
"%n clients": "%n mijoz"     // 37 clients -> 37 mijoz
```

**Keep the same number of `%n` in the translation as in the English key.** An
entry with a different count is dropped by the build rather than shipped.

### Opting out

Anything inside an element carrying `data-no-i18n` is left alone. That is how the
language picker keeps showing "English / O'zbekcha / Русский" whatever language is
active. Use it for brand names and user-generated content.

## Changing the wording

To fix a translation, edit the value in `assets/js/i18n/uz.js` or `ru.js` and
reload. Nothing needs rebuilding.

To add a **new** English string, just write it in the module as normal. It will
appear in English in all three languages until you add a key for it. Add the key
by hand to both dictionaries, using the on-screen English as the key — including
its punctuation and any emoji, exactly.

If you are unsure what the exact on-screen string is, open the page, switch to
Russian, and look for the text still in English: that is the key you need.

## Adding a fourth language

1. Create `assets/js/i18n/<code>.js` following the same shape
   (`window.I18N_DICT.<code> = { ... }`).
2. Add a `<script>` tag for it next to the other two in `index.html`,
   `login.html` and `signup.html`.
3. Add one line to the `LANGS` array at the top of
   [`i18n.js`](../../assets/js/core/i18n.js) with the code, the name to show in the
   picker, and a BCP-47 locale for date formatting.

Nothing else changes — the picker builds itself from that array.
