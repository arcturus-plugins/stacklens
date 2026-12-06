<script setup lang="ts">
// Category filter chips. The strip overflows on a narrow popup, so the active
// chip is scrolled into view whenever it changes.
import { nextTick, ref, watch } from "vue";
import { motion } from "motion-v";

const props = defineProps<{
  active: string;
  categories: { id: string; name: string }[];
}>();

const emit = defineEmits<{ "update:active": [value: string] }>();

const strip = ref<HTMLElement | null>(null);

function revealChip(id: string) {
  const chip = strip.value?.querySelector<HTMLElement>(`[data-chip="${id}"]`);
  const track = strip.value;
  if (!chip || !track) return;

  const left = chip.offsetLeft - track.clientWidth / 2 + chip.clientWidth / 2;
  track.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
}

watch(
  () => props.active,
  async (id) => {
    await nextTick();
    revealChip(id);
  },
);

function onWheel(event: WheelEvent) {
  const track = strip.value;
  if (!track || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

  track.scrollLeft += event.deltaY;
  event.preventDefault();
}

function select(id: string) {
  emit("update:active", id);
  revealChip(id);
}
</script>

<template>
  <section aria-label="Filter by category" class="shrink-0 px-4 pt-3 pb-2">
    <div ref="strip" class="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto px-1 py-0.5" role="group" @wheel="onWheel">
      <motion.button
        type="button"
        data-chip="all"
        :aria-pressed="active === 'all'"
        class="shrink-0 rounded-md px-2.5 py-1 text-[12px] leading-4 transition-colors focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none"
        :class="active === 'all' ? 'bg-primary font-medium text-primary-foreground' : 'border border-border bg-background font-medium text-muted-foreground hover:bg-accent hover:text-foreground'"
        :while-tap="{ scale: 0.95 }"
        :transition="{ type: 'spring', stiffness: 600, damping: 30 }"
        @click="select('all')"
      >
        All
      </motion.button>

      <motion.button
        v-for="category in categories"
        :key="category.id"
        type="button"
        :data-chip="category.id"
        :aria-pressed="active === category.id"
        class="shrink-0 rounded-md px-2.5 py-1 text-[12px] leading-4 transition-colors focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none"
        :class="
          active === category.id ? 'bg-primary font-medium text-primary-foreground' : 'border border-border bg-background font-medium text-muted-foreground hover:bg-accent hover:text-foreground'
        "
        :while-tap="{ scale: 0.95 }"
        :transition="{ type: 'spring', stiffness: 600, damping: 30 }"
        @click="select(category.id)"
      >
        {{ category.name }}
      </motion.button>
    </div>
  </section>
</template>
