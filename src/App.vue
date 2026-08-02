<script setup lang="ts">
import { computed, ref } from 'vue';
import { EventChoice, GameEvent, Season, StateMachine, Team } from './models';
import PlayerChip from './PlayerChip.vue';

const eventDeck: GameEvent[] = [
  new GameEvent('Midweek Training Focus', 'The squad needs a clear priority before the next fixture. Choose how to shape the week.', [
    new EventChoice('dev', 'Develop young talent', '+1 academy focus'),
    new EventChoice('tactics', 'Refine pressing tactics', '+1 tactical sharpness'),
    new EventChoice('match', 'Prepare for the derby', '+1 big-game readiness'),
  ]),
  new GameEvent('Transfer Window Surprise', 'A scout has identified three interesting profiles. Each arrives with a price tag.', [
    new EventChoice('buy-1', 'Sign a defensive anchor', 'Add a center-back'),
    new EventChoice('buy-2', 'Buy a creative midfielder', 'Add a creator'),
    new EventChoice('buy-3', 'Pursue a lethal finisher', 'Add a striker'),
  ]),
];

const team = ref(new Team('Atlético Norte', 12000000, 1, '4-3-3'));
const eventIndex = ref(0);
const messages = ref(['Choose your first priority for the season.']);
const selectedPlayerId = ref<string>();
const substitutionPlayerId = ref<string>();
const currentEvent = computed(() => eventDeck[eventIndex.value % eventDeck.length]);
const averageStats = computed(() => team.value.getAverageStats());

function handleChoice(choice: EventChoice) {
  messages.value.push(`${choice.label}: ${choice.effect}`);
  eventIndex.value++;
}

function selectPlayer(playerId: string) {
  if (substitutionPlayerId.value) {
    team.value.substitute(playerId, substitutionPlayerId.value);
    team.value = team.value.clone();
    selectedPlayerId.value = undefined;
    substitutionPlayerId.value = undefined;
    return;
  }

  selectedPlayerId.value = selectedPlayerId.value === playerId ? undefined : playerId;
}

function startSubstitution() {
  substitutionPlayerId.value = selectedPlayerId.value;
  selectedPlayerId.value = undefined;
}

new StateMachine(team.value, new Season(1, false, false)).nextState();
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <div><p class="eyebrow">Rogue Fulbo</p><h1>{{ team.name }}</h1></div>
      <div class="topbar-stats"><span>Season {{ team.season }}</span><span>Budget: {{ team.budget.toLocaleString() }}</span></div>
    </header>

    <main class="main-grid" id="main">
      <section class="panel panel-large">
        <div class="panel-header"><h2>Team Sheet</h2><p>Set your starting XI.</p></div>
        <div class="pitch">
          <div class="pitch-line"><PlayerChip :player="team.goalkeeper" type="lineUp" @select="selectPlayer" /></div>
          <div class="pitch-line"><PlayerChip v-for="player in team.defenders" :key="player.id" :player="player" type="lineUp" @select="selectPlayer" /></div>
          <div class="pitch-line"><PlayerChip v-for="player in team.midfielders" :key="player.id" :player="player" type="lineUp" @select="selectPlayer" /></div>
          <div class="pitch-line"><PlayerChip v-for="player in team.forwards" :key="player.id" :player="player" type="lineUp" @select="selectPlayer" /></div>
        </div>
        <div v-if="selectedPlayerId" class="player-menu"><button title="Substitute" @click="startSubstitution">🔁</button><button title="Close" @click="selectedPlayerId = undefined">ℹ️</button></div>
        <p v-if="substitutionPlayerId" class="substitution-hint">Select another player to make the substitution.</p>
      </section>

      <section class="panel">
        <div class="panel-header"><h2>Season Snapshot</h2><p>Current squad quality and outlook.</p></div>
        <ul class="stats-list"><li>Average squad rating: {{ averageStats }}</li><li v-for="player in team.squad" :key="player.id"><PlayerChip :player="player" type="list" @select="selectPlayer" /></li></ul>
        <div class="message-box" role="log" aria-live="polite"><div v-for="(entry, index) in messages" :key="`${entry}-${index}`" class="message-entry">{{ entry }}</div></div>
      </section>

      <section class="panel panel-wide">
        <div class="panel-header"><h2>Decision Screen</h2><p>{{ currentEvent.title }}</p></div>
        <p class="event-description">{{ currentEvent.description }}</p>
        <div class="choice-grid"><button v-for="choice in currentEvent.choices" :key="choice.id" @click="handleChoice(choice)"><strong>{{ choice.label }}</strong><span>{{ choice.effect }}</span></button></div>
      </section>
    </main>
  </div>
</template>
