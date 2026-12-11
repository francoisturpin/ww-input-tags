export default {
  editor: {
    label: {
      en: 'Input Tags',
      fr: 'Champ à puces',
    },
    icon: 'text',
  },

  options: {
    // The root is the field itself: a wrapping flex row of chips followed by the text
    // input. Never let the compiler fall back to a block-level display.
    displayAllowedValues: ['flex', 'inline-flex'],
  },

  // Selector-based states: CSS matching only, anchored on the component root with `&`.
  // The component owns the classes; no add-state / remove-state runtime events are needed.
  states: [
    { label: 'filled', selector: '&.filled' },
    { label: 'readonly', selector: '&.readonly' },
    { label: 'focus', selector: '&:focus-within' },
  ],

  // CSS renderer hook: runs for every compiled state x breakpoint slot.
  // Values are passed straight through so formulas stay reactive.
  css({ content }) {
    return [
      { property: '--it-font-size', value: content.fontSize },
      { property: '--it-text-color', value: content.textColor },
      { property: '--it-bg-color', value: content.backgroundColor },
      { property: '--it-placeholder-color', value: content.placeholderColor },
      { property: '--it-border-color', value: content.borderColor },
      { property: '--it-border-width', value: content.borderWidth },
      { property: '--it-border-radius', value: content.borderRadius },
      { property: '--it-padding', value: content.padding },
      { property: '--it-gap', value: content.gap },
      { property: '--it-tag-bg-color', value: content.tagBackgroundColor },
      { property: '--it-tag-text-color', value: content.tagTextColor },
      { property: '--it-tag-border-radius', value: content.tagBorderRadius },
      { property: '--it-tag-padding', value: content.tagPadding },
      { property: '--it-tag-remove-size', value: content.tagRemoveIconSize },
      { property: '--it-tag-remove-color', value: content.tagRemoveIconColor },
    ]
  },

  triggerEvents: [
    {
      name: 'change',
      label: { en: 'On change' },
      event: { value: [] },
      default: true,
    },
    {
      name: 'add',
      label: { en: 'On add' },
      event: { value: [], added: '' },
    },
    {
      name: 'remove',
      label: { en: 'On remove' },
      event: { value: [], removed: '' },
    },
    { name: 'focus', label: { en: 'On focus' }, event: null },
    { name: 'blur', label: { en: 'On blur' }, event: null },
  ],

  // Each action maps to a method returned by the component's setup().
  actions: [
    { label: { en: 'Reset value' }, action: 'resetValue' },
    {
      label: { en: 'Set value' },
      action: 'setValue',
      // Same shape as the official select input ("Set value": type 'any', required).
      args: [{ name: 'value', type: 'any', required: true }],
    },
    { label: { en: 'Focus element' }, action: 'focusInput' },
  ],

  properties: {
    // — Settings
    initialValue: {
      label: { en: 'Initial value' },
      type: 'Array',
      section: 'settings',
      options: {
        item: { type: 'Text' },
      },
      defaultValue: [],
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'array',
        tooltip: 'Array of strings, e.g. ["François", "Mathieu"]. Any other value ("", null, a string) is treated as an empty array.',
      },
      propertyHelp: 'When this value changes from the outside, the component realigns on it, clears the text being typed and does not trigger "On change".',
      /* wwEditor:end */
    },
    placeholder: {
      label: { en: 'Placeholder' },
      type: 'Text',
      section: 'settings',
      multiLang: true,
      defaultValue: '',
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'string',
        tooltip: 'Text shown in the input while it is empty',
      },
      /* wwEditor:end */
    },
    removeLabel: {
      label: { en: 'Remove button label' },
      type: 'Text',
      section: 'settings',
      multiLang: true,
      defaultValue: { en: 'Remove', fr: 'Retirer' },
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'string',
        tooltip: 'Accessible label of the remove button; the chip text is appended, e.g. "Remove François"',
      },
      /* wwEditor:end */
    },
    separators: {
      label: { en: 'Separators' },
      type: 'Text',
      section: 'settings',
      defaultValue: ',;',
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'string',
        tooltip: 'Characters that validate the current text, e.g. ",;". Each character is a separator; spaces are ignored. Bind an array of strings (e.g. [" ", "|"]) to use a space or a multi-character separator. Empty: Enter and blur only.',
      },
      propertyHelp: 'Enter and loss of focus always validate. Line breaks always split a pasted text.',
      /* wwEditor:end */
    },
    maxItems: {
      label: { en: 'Max items' },
      type: 'Number',
      section: 'settings',
      options: { min: 0, step: 1 },
      defaultValue: 0,
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'number',
        tooltip: 'Maximum number of chips. 0 or empty: no limit.',
      },
      /* wwEditor:end */
    },
    allowDuplicates: {
      label: { en: 'Allow duplicates' },
      type: 'OnOff',
      section: 'settings',
      defaultValue: false,
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'boolean',
        tooltip: 'When off, a text already present is ignored (case-insensitive comparison)',
      },
      /* wwEditor:end */
    },
    readonly: {
      label: { en: 'Read only' },
      type: 'OnOff',
      section: 'settings',
      defaultValue: false,
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'boolean',
        tooltip: 'Prevent the user from adding or removing chips',
      },
      /* wwEditor:end */
    },
    disabled: {
      label: { en: 'Disabled' },
      type: 'OnOff',
      section: 'settings',
      defaultValue: false,
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'boolean',
        tooltip: 'Disable the field: no typing, no removal, no focus',
      },
      /* wwEditor:end */
    },
    required: {
      label: { en: 'Required' },
      type: 'OnOff',
      section: 'settings',
      defaultValue: false,
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'boolean',
        tooltip: 'Mark the field as required (aria-required)',
      },
      /* wwEditor:end */
    },

    // — Typography
    fontSize: {
      label: { en: 'Font size' },
      type: 'Length',
      section: 'style',
      options: {
        unitChoices: [
          { value: 'px', label: 'px', min: 8, max: 72 },
          { value: 'em', label: 'em', min: 0.5, max: 4, step: 0.05 },
          { value: 'rem', label: 'rem', min: 0.5, max: 4, step: 0.05 },
        ],
      },
      responsive: true,
      states: true,
      defaultValue: '14px',
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'string',
        tooltip: 'CSS font-size value, e.g. "14px", "1rem"',
      },
      /* wwEditor:end */
    },

    // — Field colors
    textColor: {
      label: { en: 'Text color' },
      type: 'Color',
      section: 'style',
      responsive: true,
      states: true,
      defaultValue: '#1a1a1a',
      bindable: true,
    },
    backgroundColor: {
      label: { en: 'Field background' },
      type: 'Color',
      section: 'style',
      responsive: true,
      states: true,
      defaultValue: '#ffffff',
      bindable: true,
    },
    placeholderColor: {
      label: { en: 'Placeholder color' },
      type: 'Color',
      section: 'style',
      responsive: true,
      states: true,
      defaultValue: '#9ca3af',
      bindable: true,
    },

    // — Field border
    borderColor: {
      label: { en: 'Field border color' },
      type: 'Color',
      section: 'style',
      responsive: true,
      states: true,
      defaultValue: '#d1d5db',
      bindable: true,
    },
    borderWidth: {
      label: { en: 'Field border width' },
      type: 'Length',
      section: 'style',
      responsive: true,
      states: true,
      defaultValue: '1px',
      bindable: true,
    },
    borderRadius: {
      label: { en: 'Field border radius' },
      type: 'Length',
      section: 'style',
      responsive: true,
      states: true,
      defaultValue: '6px',
      bindable: true,
    },

    // — Field spacing
    // Text rather than Length: the Length control holds a single value + unit and
    // rejects a shorthand such as "6px 10px" with "Value not in the list".
    padding: {
      // "Field padding" rather than "Padding": WeWeb's native Spacing section already
      // shows a Padding control, which owns the root's padding. This one applies to the
      // inner field wrapper (.it-field) and follows states and breakpoints through css().
      label: { en: 'Field padding' },
      type: 'Text',
      section: 'style',
      responsive: true,
      states: true,
      defaultValue: '4px 8px',
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'string',
        tooltip: 'CSS padding shorthand, e.g. "4px 8px", "8px" or "4px 8px 4px 8px"',
      },
      /* wwEditor:end */
    },
    gap: {
      label: { en: 'Gap' },
      type: 'Length',
      section: 'style',
      responsive: true,
      states: true,
      defaultValue: '6px',
      bindable: true,
    },

    // — Chips
    tagBackgroundColor: {
      label: { en: 'Chip background' },
      type: 'Color',
      section: 'style',
      responsive: true,
      states: true,
      defaultValue: '#e5e7eb',
      bindable: true,
    },
    tagTextColor: {
      label: { en: 'Chip text color' },
      type: 'Color',
      section: 'style',
      responsive: true,
      states: true,
      defaultValue: '#1a1a1a',
      bindable: true,
    },
    tagBorderRadius: {
      label: { en: 'Chip border radius' },
      type: 'Length',
      section: 'style',
      responsive: true,
      states: true,
      defaultValue: '4px',
      bindable: true,
    },
    tagPadding: {
      label: { en: 'Chip padding' },
      type: 'Text',
      section: 'style',
      responsive: true,
      states: true,
      defaultValue: '2px 6px',
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'string',
        tooltip: 'CSS padding shorthand, e.g. "2px 6px"',
      },
      /* wwEditor:end */
    },
    tagRemoveIconSize: {
      label: { en: 'Remove icon size' },
      type: 'Length',
      section: 'style',
      responsive: true,
      states: true,
      defaultValue: '10px',
      bindable: true,
    },
    tagRemoveIconColor: {
      label: { en: 'Remove icon color' },
      type: 'Color',
      section: 'style',
      responsive: true,
      states: true,
      defaultValue: '#6b7280',
      bindable: true,
    },
  },
}
