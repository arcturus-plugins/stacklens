<script setup lang="ts">
// Sticky header: hostname, https state, detection count, manual rescan.
import { RefreshCw, ShieldCheck } from "lucide-vue-next";
import { motion } from "motion-v";

defineProps<{
  scanning: boolean;
  host: string;
  secure: boolean;
  count: string;
}>();

defineEmits<{ rescan: [] }>();
</script>

<template>
  <header class="sticky top-0 z-20 flex shrink-0 items-center justify-between gap-2 border-b border-border bg-background px-4 py-3">
    <div class="flex min-w-0 items-center gap-2.5">
      <img src="/icon/48.png" alt="" aria-hidden="true" width="32" height="32" class="size-8 shrink-0 rounded-lg" />

      <div class="flex min-w-0 flex-col">
        <span class="text-[15px] leading-none font-semibold tracking-tight text-foreground"> StackLens </span>
        <span class="mt-1 flex min-w-0 items-center gap-1.5">
          <span class="truncate font-mono text-[12px] leading-4 text-muted-foreground">
            {{ host }}
          </span>
          <ShieldCheck v-if="secure" class="size-3 shrink-0 text-emerald" :stroke-width="2.25" />
        </span>
      </div>
    </div>

    <div class="flex shrink-0 items-center gap-1.5">
      <motion.span
        :key="count"
        class="inline-flex h-8 items-center rounded-full border border-border bg-background px-3 font-mono text-[12px] leading-4 text-foreground tabular-nums"
        role="status"
        :initial="{ opacity: 0, scale: 0.9 }"
        :animate="{ opacity: 1, scale: 1 }"
        :transition="{ type: 'spring', stiffness: 520, damping: 26 }"
      >
        {{ count }}
      </motion.span>

      <button
        type="button"
        title="Rescan page"
        aria-label="Rescan page"
        :disabled="scanning"
        class="inline-flex size-8 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none disabled:opacity-50"
        @click="$emit('rescan')"
      >
        <RefreshCw class="size-4" :stroke-width="1.75" :class="scanning ? 'animate-spin' : ''" />
      </button>
    </div>
  </header>
</template>
