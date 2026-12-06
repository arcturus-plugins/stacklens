<script setup lang="ts">
// One collapsible category section. Collapse state is local and in-memory only;
// App.vue re-keys groups per active tab, so switching categories resets it.
import { ref } from "vue";
import { ChevronDown } from "lucide-vue-next";
import { motion } from "motion-v";
import type { Detection } from "@/engine";
import { groupIcon } from "../presentation";
import TechRow from "./TechRow.vue";

const props = defineProps<{
  id: string;
  name: string;
  items: Detection[];
  index: number;
}>();

const open = ref(true);
const spring = { type: "spring", stiffness: 420, damping: 34, mass: 0.9 } as const;
</script>

<template>
  <motion.section
    class="shrink-0 overflow-hidden rounded-lg border border-border bg-card"
    :initial="{ opacity: 0, y: 10, scale: 0.985 }"
    :animate="{ opacity: 1, y: 0, scale: 1 }"
    :transition="{ ...spring, delay: Math.min(index, 6) * 0.04 }"
  >
    <button
      type="button"
      class="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none focus-visible:ring-inset"
      :aria-expanded="open"
      @click="open = !open"
    >
      <span class="flex items-center gap-2">
        <component :is="groupIcon(id)" class="size-4 text-muted-foreground" :stroke-width="1.75" aria-hidden="true" />
        <span class="text-[13px] leading-4.5 font-semibold tracking-tight text-foreground">
          {{ name }}
        </span>
      </span>

      <motion.span class="flex items-center text-muted-foreground" :animate="{ rotate: open ? 180 : 0 }" :transition="{ type: 'spring', stiffness: 620, damping: 30 }">
        <ChevronDown class="size-4" :stroke-width="1.75" />
      </motion.span>
    </button>

    <motion.div
      class="overflow-hidden"
      :initial="false"
      :animate="{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }"
      :transition="{
        height: { type: 'spring', stiffness: 380, damping: 36, mass: 1 },
        opacity: { duration: open ? 0.18 : 0.1 },
      }"
    >
      <div class="divide-y divide-border border-t border-border">
        <TechRow v-for="(item, row) in items" :key="item.name" :item="item" :index="row" />
      </div>
    </motion.div>
  </motion.section>
</template>
