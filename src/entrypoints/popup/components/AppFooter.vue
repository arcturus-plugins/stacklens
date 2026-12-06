<script setup lang="ts">
// Scan status, fingerprint count, and copy-as-text (one technology per line).
import { Check, Copy } from "lucide-vue-next";

defineProps<{
  signatures: number | null;
  status: string;
  copied: boolean;
  canCopy: boolean;
}>();

defineEmits<{ copy: [] }>();
</script>

<template>
  <footer class="mt-auto flex shrink-0 items-center justify-between gap-2 border-t border-border bg-background px-4 py-3">
    <div class="flex min-w-0 flex-col gap-0.5">
      <span class="flex items-center gap-2 text-[12px] leading-4 text-muted-foreground">
        <span class="size-2 shrink-0 rounded-full bg-emerald" aria-hidden="true"></span>
        <span class="truncate tabular-nums">{{ status }}</span>
      </span>
      <span class="font-mono text-[10px] leading-3 text-muted-foreground tabular-nums">
        {{ signatures ? `${signatures.toLocaleString()} fingerprints` : "fingerprints" }}
      </span>
    </div>

    <button
      type="button"
      :disabled="!canCopy"
      class="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-[12px] font-medium text-foreground shadow-sm transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none disabled:opacity-40"
      @click="$emit('copy')"
    >
      <Check v-if="copied" class="size-3.5 text-emerald" :stroke-width="1.75" />
      <Copy v-else class="size-3.5 text-muted-foreground" :stroke-width="1.75" />
      {{ copied ? "Copied" : "Copy stack" }}
    </button>
  </footer>
</template>
