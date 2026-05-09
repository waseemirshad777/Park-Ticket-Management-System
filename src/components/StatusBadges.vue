<template>
    <q-badge
      v-if="badgeStyle"
      class="q-pa-sm b-rounded-sm"
      :class="[badgeStyle.bg, badgeStyle.text]"
      :label="props.status"
    />
  </template>

  <script setup>
  import { computed } from "vue";

  const props = defineProps({
    status: String
  });

  const statusStyles = {
    completed: { bg: "bg-green-1", text: "text-positive" },
    cancelled: { bg: "bg-red-2", text: "text-negative" },
    pending: { bg: "bg-orange-1", text: "text-orange-8" },
    refund: { bg: "bg-purple-1", text: "text-purple" },
  };

  // const badgeStyle = computed(() => statusStyles[props.status?.toLowerCase()] || null);
  const badgeStyle = computed(() => {
    const key = typeof props.status === 'string' ? props.status.toLowerCase() : '';
    return statusStyles[key] || null;
  });
  </script>
