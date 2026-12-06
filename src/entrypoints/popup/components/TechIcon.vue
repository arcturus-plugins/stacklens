<script setup lang="ts">
// Brand glyph from the gzipped icon map; falls back to a two-letter monogram
// for technologies simple-icons does not cover.
import { computed } from "vue";
import { techIcons } from "../tech-icons";
import { monogram } from "../presentation";

const props = defineProps<{ name: string }>();

const icon = computed(() => techIcons.value[props.name]);
</script>

<template>
  <span class="flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-background" aria-hidden="true">
    <svg v-if="icon" viewBox="0 0 24 24" class="size-4">
      <path :d="icon[0]" :fill="`#${icon[1]}`" />
    </svg>
    <span v-else class="font-mono text-[10px] font-semibold text-muted-foreground">
      {{ monogram(name) }}
    </span>
  </span>
</template>
