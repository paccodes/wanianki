<script setup lang="ts">
import { computed, nextTick, ref, useId } from "vue";

import { chevronDownIconPath } from "../icon-paths";
import type { DropdownOption } from "../types";
import { clamp } from "../utils";

import BaseIcon from "./base-icon.vue";

const props = defineProps<{
  label: string;
  options: DropdownOption[];
}>();

const selectedValue = defineModel<string>({ default: "" });

const id = useId();

const triggerRef = ref<HTMLButtonElement | null>(null);
const listRef = ref<HTMLUListElement | null>(null);

const isOpen = ref(false);
const opensUpward = ref(false);
const activeIndex = ref(0);

const selectedIndex = computed(() =>
  props.options.findIndex(({ value }) => value === selectedValue.value),
);

const open = async () => {
  activeIndex.value = Math.max(selectedIndex.value, 0);
  opensUpward.value = false;
  isOpen.value = true;

  triggerRef.value?.focus();

  await nextTick();

  const bottom = listRef.value?.getBoundingClientRect().bottom ?? 0;

  opensUpward.value = bottom > window.innerHeight;
};

const close = () => {
  isOpen.value = false;
};

const toggle = () => {
  if (isOpen.value) {
    close();
  } else {
    open();
  }
};

const select = (index: number) => {
  const option = props.options[index];

  if (option) {
    selectedValue.value = option.value;
  }

  close();
};

const onKeydown = (event: KeyboardEvent) => {
  const lastIndex = props.options.length - 1;
  const targetIndexes: Record<string, number> = {
    ArrowDown: activeIndex.value + 1,
    ArrowUp: activeIndex.value - 1,
    Home: 0,
    End: lastIndex,
  };
  const targetIndex = targetIndexes[event.key];

  if (targetIndex !== undefined) {
    event.preventDefault();

    if (isOpen.value) {
      activeIndex.value = clamp(targetIndex, 0, lastIndex);
    } else {
      open();
    }
  } else if (isOpen.value && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();

    select(activeIndex.value);
  } else if (event.key === "Escape") {
    close();
  }
};
</script>

<template>
  <div class="select">
    <button
      ref="triggerRef"
      type="button"
      class="trigger"
      :class="{ open: isOpen }"
      role="combobox"
      aria-haspopup="listbox"
      :aria-label="label"
      :aria-expanded="isOpen"
      :aria-controls="`${id}-list`"
      :aria-activedescendant="isOpen ? `${id}-${activeIndex}` : undefined"
      :title="label"
      @click="toggle"
      @blur="close"
      @keydown="onKeydown"
    >
      <span>{{ options[selectedIndex]?.label }}</span>
      <base-icon :path="chevronDownIconPath" width="16px" height="16px" />
    </button>
    <ul
      v-if="isOpen"
      :id="`${id}-list`"
      ref="listRef"
      class="list"
      :class="{ upward: opensUpward }"
      role="listbox"
      :aria-label="label"
      @mousedown.prevent
    >
      <li
        v-for="(option, index) in options"
        :id="`${id}-${index}`"
        :key="option.value"
        class="option"
        :class="{
          active: index === activeIndex,
          selected: index === selectedIndex,
        }"
        role="option"
        :aria-selected="index === selectedIndex"
        @mouseenter="activeIndex = index"
        @click="select(index)"
      >
        {{ option.label }}
      </li>
    </ul>
  </div>
</template>

<style scoped>
.select {
  position: relative;
  width: 18ch;
  font-size: 0.8rem;
}

.trigger {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  padding: 2px 6px;
  border: 1px solid var(--background-color-3);
  border-radius: var(--radius-md);
  background: var(--background-color-0);
  color: var(--foreground-color-0);
  cursor: pointer;
  font-family: inherit;
  font-size: inherit;
  transition: var(--transition-base);
  white-space: nowrap;
}

.trigger:hover {
  border-color: var(--primary-color-transparent);
}

.trigger:focus-visible,
.trigger.open {
  border-color: var(--primary-color);
  box-shadow: var(--shadow-glow) var(--primary-color-glow);
}

.list {
  position: absolute;
  z-index: 100;
  top: calc(100% + 4px);
  right: 0;
  left: 0;
  overflow: hidden;
  padding: 0;
  border: 1px solid var(--background-color-3);
  border-radius: var(--radius-md);
  margin: 0;
  background: var(--background-color-1);
  box-shadow: var(--shadow-lg);
  list-style: none;
}

.list.upward {
  top: auto;
  bottom: calc(100% + 4px);
}

.option {
  padding: 8px 10px;
  cursor: pointer;
  transition: var(--transition-fast);
  user-select: none;
}

.option.active {
  background: var(--background-color-2);
}

.option.selected {
  color: var(--primary-color);
}

.option.selected:not(.active) {
  background: var(--primary-color-transparent);
}

@media (width <= 768px) {
  .trigger {
    padding-block: 8px;
  }
}
</style>
