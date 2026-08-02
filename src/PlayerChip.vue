<script setup lang="ts">
import { Player } from './player';

defineProps<{
  player: Player;
  type: 'lineUp' | 'list';
}>();

defineEmits<{
  select: [playerId: string];
}>();
</script>

<template>
  <div class="player-card" :id="player.id" @click="$emit('select', player.id)">
    <span class="player-position" :class="{ hidden: type === 'lineUp' }">{{ player.position }}</span>
    {{ player.shortName() }}
    <span class="player-ovr" :class="`player-ovr-${player.getOvrCategory()}`">{{ player.ovr }}</span>
  </div>
</template>
