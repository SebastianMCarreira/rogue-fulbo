export { Player, Position, randomInt } from './player';
export type { PeakAge, RivalTeam } from './player';
export { Team } from './team';
export { Season, StateMachine, TURN_LENGTH_TIME } from './state-machine';

export class EventChoice {
  constructor(public id: string, public label: string, public effect: string) {}
}

export class GameEvent {
  constructor(public title: string, public description: string, public choices: EventChoice[]) {}
}
