<script setup lang="ts">
// One technology row: name, extra categories, version chip.
// The percentage chip only renders below 100, so seeing it means the score came
// from implies or from a rule with a discounted confidence.
import { computed } from "vue";
import { motion } from "motion-v";
import type { Detection } from "@/engine";
import TechIcon from "./TechIcon.vue";

const props = defineProps<{
  item: Detection;
  index: number;
}>();

const subtitle = computed(() =>
  props.item.categories
    .slice(1)
    .map((category) => category.name)
    .join(" · "),
);

// A detection that only comes from another site's files is not this page's
// stack: an Angular app loading a React widget shows both, and the badge says
// which one the page actually brought with it.
const embeddedHint = computed(() => `Only found in code loaded from ${(props.item.origins ?? []).join(", ")}`);
</script>

<template>
  <motion.div
    class="flex items-center justify-between px-3.5 py-2.5 transition-colors hover:bg-muted/30"
    :initial="{ opacity: 0, x: -6 }"
    :animate="{ opacity: 1, x: 0 }"
    :transition="{
      duration: 0.22,
      delay: 0.04 + Math.min(index, 8) * 0.025,
      ease: [0.22, 1, 0.36, 1],
    }"
  >
    <div class="flex min-w-0 items-center gap-2.5">
      <TechIcon :name="item.name" />

      <div class="flex min-w-0 flex-col">
        <span class="flex min-w-0 items-center gap-1.5">
          <span class="truncate text-[13px] leading-4.5 font-medium text-foreground">
            {{ item.name }}
          </span>
          <span v-if="item.embedded" class="shrink-0 rounded border border-border bg-muted px-1.5 py-px text-[10px] leading-3.5 font-medium text-muted-foreground" :title="embeddedHint">
            Embedded
          </span>
        </span>
        <span v-if="subtitle" class="truncate text-[12px] leading-4 text-muted-foreground">
          {{ subtitle }}
        </span>
      </div>
    </div>

    <div class="flex shrink-0 items-center gap-1.5">
      <span v-if="item.confidence < 100" class="font-mono text-[10px] text-muted-foreground"> {{ item.confidence }}% </span>
      <span v-if="item.version" class="inline-flex items-center rounded-md border border-border bg-secondary px-2 py-0.5 font-mono text-[12px] leading-4 text-secondary-foreground tabular-nums">
        v{{ item.version }}
      </span>
      <span v-else class="inline-flex items-center rounded-md border border-border bg-background px-2 py-0.5 font-mono text-[12px] leading-4 text-muted-foreground tabular-nums"> — </span>
    </div>
  </motion.div>
</template>
