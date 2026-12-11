<template>
  <div
    class="ww-input-tags"
    :class="stateClasses"
    role="group"
    @mousedown="onContainerMouseDown"
  >
    <!-- The padding lives on this inner wrapper, not on the root: WeWeb's native Spacing
         styles own the root's padding and override a value set from the stylesheet. -->
    <div class="it-field">
    <span v-for="(tag, index) in tags" :key="`${index}-${tag}`" class="it-tag">
      <span class="it-tag__label">{{ tag }}</span>
      <button
        v-if="!isLocked"
        class="it-tag__remove"
        type="button"
        :aria-label="`${removeLabel} ${tag}`.trim()"
        @click.stop="removeAt(index)"
      >
        <svg viewBox="0 0 10 10" aria-hidden="true">
          <path d="M1 1l8 8M9 1l-8 8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        </svg>
      </button>
    </span>

    <input
      ref="inputRef"
      class="it-input"
      type="text"
      autocomplete="off"
      :value="draft"
      :placeholder="tags.length ? undefined : placeholder"
      :aria-label="placeholder || undefined"
      :aria-required="content?.required ? 'true' : undefined"
      :readonly="isReadonly"
      :disabled="isDisabled"
      @input="onInput"
      @keydown="onKeydown"
      @paste="onPaste"
      @focus="onFocus"
      @blur="onBlur"
    />
    </div>
  </div>
</template>

<script>
import { computed, watch, ref } from 'vue'

// Anything that is not an array ("", null, undefined, a string…) is an empty value.
// Strings are trimmed, numbers and booleans converted, everything else dropped.
const normalize = (raw) => {
  if (!Array.isArray(raw)) return []
  const out = []
  for (const item of raw) {
    let text = null
    if (typeof item === 'string') text = item
    else if (typeof item === 'number' && Number.isFinite(item)) text = String(item)
    else if (typeof item === 'boolean') text = String(item)
    if (text === null) continue
    text = text.trim()
    if (text) out.push(text)
  }
  return out
}

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export default {
  name: 'InputTags',

  props: {
    uid: { type: String, required: true },
    content: { type: Object, required: true },
    /* wwEditor:start */
    wwEditorState: { type: Object, required: true },
    /* wwEditor:end */
  },

  emits: ['trigger-event'],

  setup(props, { emit }) {
    // — Internal variable exposed to NoCode users
    const { value: internalValue, setValue: setInternalValue } =
      wwLib.wwVariable.useComponentVariable({
        uid: props.uid,
        name: 'value',
        type: 'array',
        defaultValue: normalize(props.content?.initialValue),
      })

    const tags = computed(() => (Array.isArray(internalValue.value) ? internalValue.value : []))

    // — Text being typed
    const inputRef = ref(null)
    const draft = ref('')

    // The DOM value is written too: when the draft goes '' → ',' → '' within one tick,
    // Vue sees no change and would leave the separator in the input.
    const setDraft = (text) => {
      draft.value = text
      if (inputRef.value && inputRef.value.value !== text) inputRef.value.value = text
    }

    // — Initial value, reactive.
    // Watched through a normalised key rather than the array reference: a bound formula
    // hands back a new array on every evaluation, and "", null and [] are the same value.
    // No event here: the workflow that writes the bound variable would loop.
    const initialKey = computed(() => JSON.stringify(normalize(props.content?.initialValue)))

    watch(initialKey, (key) => {
      // Echo of the component's own change (the "On change" workflow wrote event.value back
      // into the bound variable, possibly a few ms later): nothing to realign, and the text
      // typed in the meantime must survive.
      if (key === JSON.stringify(tags.value)) return
      setInternalValue(normalize(props.content?.initialValue))
      setDraft('')
    })

    // — Settings
    const isEditing = computed(() => {
      /* wwEditor:start */
      return !!props.wwEditorState?.isEditing
      /* wwEditor:end */
      // eslint-disable-next-line no-unreachable
      return false
    })

    const isDisabled = computed(() => !!props.content?.disabled)
    const isReadonly = computed(() => !!props.content?.readonly || isEditing.value)
    const isLocked = computed(() => isDisabled.value || isReadonly.value)

    const placeholder = computed(() => {
      const text = wwLib.wwLang.getText(props.content?.placeholder)
      return typeof text === 'string' ? text : ''
    })

    const removeLabel = computed(() => {
      const text = wwLib.wwLang.getText(props.content?.removeLabel)
      return typeof text === 'string' ? text : ''
    })

    const maxItems = computed(() => {
      const max = Math.floor(Number(props.content?.maxItems))
      return Number.isFinite(max) && max > 0 ? max : Infinity
    })

    // A string lists one separator per character (spaces ignored); an array lists them
    // as they are, which allows a space or a multi-character separator.
    const separatorList = computed(() => {
      const raw = props.content?.separators
      const list = Array.isArray(raw)
        ? raw.filter((item) => typeof item === 'string' && item.length > 0)
        : typeof raw === 'string'
          ? Array.from(raw).filter((char) => char.trim() !== '')
          : []
      return [...new Set(list)].map(escapeRegExp)
    })

    // No "g" flag: split() does not need it and test() stays stateless.
    const separatorRegex = computed(() =>
      separatorList.value.length ? new RegExp(separatorList.value.join('|')) : null
    )

    const pasteRegex = computed(() => new RegExp([...separatorList.value, '\\r?\\n', '\\r'].join('|')))

    // — Mutations. The only two paths that emit: user add and user removal.
    const fire = (name, event) => emit('trigger-event', { name, event })

    const addMany = (texts) => {
      const next = [...tags.value]
      const added = []
      for (const raw of texts) {
        const text = typeof raw === 'string' ? raw.trim() : ''
        if (!text) continue
        if (next.length >= maxItems.value) break
        if (!props.content?.allowDuplicates) {
          const lower = text.toLowerCase()
          if (next.some((tag) => tag.toLowerCase() === lower)) continue
        }
        next.push(text)
        added.push(text)
      }
      if (!added.length) return
      setInternalValue(next)
      // One "change" for the whole batch (a paste can add several chips), one "add" each.
      fire('change', { value: [...next] })
      for (const text of added) fire('add', { value: [...next], added: text })
    }

    const removeAt = (index) => {
      if (isLocked.value) return
      if (index < 0 || index >= tags.value.length) return
      const next = [...tags.value]
      const [removed] = next.splice(index, 1)
      setInternalValue(next)
      fire('change', { value: [...next] })
      fire('remove', { value: [...next], removed })
      // The clicked button is gone: without this, keyboard focus would fall on <body>.
      inputRef.value?.focus?.()
    }

    const commitDraft = () => {
      const text = draft.value
      setDraft('')
      addMany(separatorRegex.value ? text.split(separatorRegex.value) : [text])
    }

    // — Input handlers
    const onInput = (event) => {
      const text = event?.target?.value ?? ''
      draft.value = text
      if (isLocked.value || event?.isComposing) return
      // Separators are handled here rather than on keydown: mobile keyboards and IMEs
      // do not report a reliable key.
      if (separatorRegex.value?.test(text)) {
        const parts = text.split(separatorRegex.value)
        const rest = parts.pop() ?? ''
        addMany(parts)
        setDraft(rest.replace(/^\s+/, ''))
      }
    }

    const onKeydown = (event) => {
      if (event?.isComposing) return
      if (event?.key === 'Enter') {
        // Always: Enter must never submit a parent form, even with an empty input.
        event.preventDefault()
        if (!isLocked.value) commitDraft()
        return
      }
      if (event?.key === 'Backspace' && !event.repeat && draft.value === '' && !isLocked.value && tags.value.length) {
        event.preventDefault()
        removeAt(tags.value.length - 1)
      }
    }

    // An <input type="text"> strips line breaks before "input" fires, so a multi-line
    // paste has to be read from the clipboard.
    const onPaste = (event) => {
      const text = event?.clipboardData?.getData?.('text') ?? ''
      if (!text || !pasteRegex.value.test(text)) return
      event.preventDefault()
      if (isLocked.value) return
      const current = draft.value
      const start = event?.target?.selectionStart ?? current.length
      const end = event?.target?.selectionEnd ?? start
      const parts = `${current.slice(0, start)}${text}${current.slice(end)}`.split(pasteRegex.value)
      setDraft('')
      addMany(parts)
    }

    const onFocus = () => fire('focus', null)

    const onBlur = () => {
      if (!isLocked.value) commitDraft()
      fire('blur', null)
    }

    // A press anywhere in the field keeps (or gives) the focus to the input. Preventing
    // the default avoids a blur → commit → focus round trip when the padding, a chip or
    // a remove button is pressed.
    const onContainerMouseDown = (event) => {
      if (isEditing.value) return
      if (event?.target === inputRef.value) return
      event?.preventDefault?.()
      if (!isDisabled.value) inputRef.value?.focus?.()
    }

    // — Actions (ww-config.js `actions`). None of them emits: they are driven by
    // workflows, like an external change of the initial value.
    const setValue = (value) => {
      setInternalValue(normalize(value))
      setDraft('')
    }

    const resetValue = () => setValue(props.content?.initialValue)

    const focusInput = () => {
      if (!isDisabled.value) inputRef.value?.focus?.()
    }

    // — Root state classes, backing the selector-based states of ww-config.js.
    const stateClasses = computed(() => ({
      filled: tags.value.length > 0,
      readonly: !!props.content?.readonly,
      disabled: isDisabled.value,
    }))

    return {
      tags,
      draft,
      inputRef,
      placeholder,
      removeLabel,
      isDisabled,
      isReadonly,
      isLocked,
      stateClasses,
      removeAt,
      onInput,
      onKeydown,
      onPaste,
      onFocus,
      onBlur,
      onContainerMouseDown,
      setValue,
      resetValue,
      focusInput,
    }
  },
}
</script>

<style scoped>
/* All visual values come from the ww-config.js css() hook as CSS custom properties.
   Every var() carries the same fallback as its property defaultValue. */

.ww-input-tags {
  display: flex;
  box-sizing: border-box;
  cursor: text;
  font-size: var(--it-font-size, 14px);
  color: var(--it-text-color, #1a1a1a);
  background-color: var(--it-bg-color, #ffffff);
  border-style: solid;
  border-width: var(--it-border-width, 1px);
  border-color: var(--it-border-color, #d1d5db);
  border-radius: var(--it-border-radius, 6px);
}

.it-field {
  display: flex;
  flex: 1 1 auto;
  flex-wrap: wrap;
  align-items: center;
  min-width: 0;
  box-sizing: border-box;
  gap: var(--it-gap, 6px);
  padding: var(--it-padding, 4px 8px);
}

.ww-input-tags.readonly {
  cursor: default;
}

.ww-input-tags.disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

/* ─── Chip ────────────────────────────────────────── */
.it-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 100%;
  box-sizing: border-box;
  font: inherit;
  letter-spacing: inherit;
  cursor: default;
  color: var(--it-tag-text-color, #1a1a1a);
  background-color: var(--it-tag-bg-color, #e5e7eb);
  border-radius: var(--it-tag-border-radius, 4px);
  padding: var(--it-tag-padding, 2px 6px);
}

.it-tag__label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.it-tag__remove {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  appearance: none;
  -webkit-appearance: none;
  margin: 0;
  padding: 2px;
  border: none;
  border-radius: 2px;
  background: transparent;
  cursor: pointer;
  color: var(--it-tag-remove-color, #6b7280);
}

.it-tag__remove svg {
  display: block;
  width: var(--it-tag-remove-size, 10px);
  height: var(--it-tag-remove-size, 10px);
}

.it-tag__remove:hover {
  opacity: 0.7;
}

.it-tag__remove:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 1px;
}

/* ─── Bare text input ─────────────────────────────── */
.it-input {
  flex: 1 1 80px;
  min-width: 0;
  appearance: none;
  -webkit-appearance: none;
  margin: 0;
  padding: 2px 0;
  border: none;
  outline: none;
  background: transparent;
  font: inherit;
  letter-spacing: inherit;
  color: inherit;
}

.it-input::placeholder {
  color: var(--it-placeholder-color, #9ca3af);
  opacity: 1;
}

.it-input:disabled {
  cursor: not-allowed;
}
</style>
