<script setup lang="ts">
// The three states before a result exists: skeleton while scanning, error, and
// "nothing matched". Variants are mutually exclusive.
import { Radar, ShieldAlert } from "lucide-vue-next";
import { motion } from "motion-v";

withDefaults(
  defineProps<{
    variant: "loading" | "error" | "empty";
    title?: string;
    hint?: string;
  }>(),
  { title: "", hint: "" },
);
</script>

<template>
  <div v-if="variant === 'loading'" class="flex flex-col gap-3">
    <div v-for="index in 4" :key="index" class="relative overflow-hidden rounded-lg border border-border bg-card" :style="{ opacity: 1 - index * 0.12 }">
      <div class="flex items-center justify-between px-3.5 py-2.5">
        <div class="flex items-center gap-2">
          <span class="size-4 rounded bg-muted"></span>
          <span class="h-3 w-24 rounded bg-muted"></span>
        </div>
        <span class="size-4 rounded bg-muted"></span>
      </div>
      <div class="border-t border-border">
        <div v-for="row in index === 1 ? 2 : 1" :key="row" class="flex items-center justify-between px-3.5 py-2.5">
          <div class="flex items-center gap-2.5">
            <span class="size-7 rounded-md border border-border bg-muted"></span>
            <span class="h-3 w-20 rounded bg-muted"></span>
          </div>
          <span class="h-4 w-10 rounded-md bg-muted"></span>
        </div>
      </div>
      <div class="shimmer-bar absolute inset-0 w-1/2 bg-linear-to-r from-transparent via-white/70 to-transparent"></div>
    </div>
  </div>

  <motion.div
    v-else
    class="flex flex-col items-center rounded-lg border border-border bg-card px-4 py-8 text-center"
    :initial="{ opacity: 0, scale: 0.97, y: 6 }"
    :animate="{ opacity: 1, scale: 1, y: 0 }"
    :transition="{ type: 'spring', stiffness: 420, damping: 30 }"
  >
    <ShieldAlert v-if="variant === 'error'" class="size-6 text-danger" :stroke-width="1.75" />
    <Radar v-else class="size-6 text-muted-foreground" :stroke-width="1.75" />

    <p class="mt-2.5 text-[13px] leading-4.5 font-medium text-foreground">{{ title }}</p>
    <p class="mt-1 max-w-64 text-[12px] leading-4 text-muted-foreground">{{ hint }}</p>
  </motion.div>
</template>
