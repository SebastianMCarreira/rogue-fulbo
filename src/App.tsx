import { useMemo, useState } from 'react';
import {
  EventChoice,
  GameEvent,
  Position,
  Season,
  StateMachine,
  Team,
} from './models';
import {
  PlayerChip
} from './UI'
globalThis.selectedPlayerA;
globalThis.selectedPlayerB;
globalThis.runninSubstitution = false;

const eventDeck: GameEvent[] = [
  new GameEvent(
    'Midweek Training Focus',
    'The squad needs a clear priority before the next fixture. Choose how to shape the week.',
    [
      new EventChoice('dev', 'Develop young talent', '+1 academy focus'),
      new EventChoice('tactics', 'Refine pressing tactics', '+1 tactical sharpness'),
      new EventChoice('match', 'Prepare for the derby', '+1 big-game readiness'),
    ],
  ),
  new GameEvent(
    'Transfer Window Surprise',
    'A scout has identified three interesting profiles. Each arrives with a price tag.',
    [
      new EventChoice('buy-1', 'Sign a defensive anchor', 'Add a center-back'),
      new EventChoice('buy-2', 'Buy a creative midfielder', 'Add a creator'),
      new EventChoice('buy-3', 'Pursue a lethal finisher', 'Add a striker'),
    ],
  ),
];

function App() {
  const [team, setTeam] = useState<Team>(new Team('Atlético Norte', 12000000, 1, '4-3-3'));

  const [eventIndex, setEventIndex] = useState(0);
  const [messages, setMessages] = useState<string[]>(['Choose your first priority for the season.']);

  const currentEvent = eventDeck[eventIndex % eventDeck.length];
  const averageStats = useMemo(() => team.getAverageStats(), [team]);

  const handleChoice = (choice: EventChoice) => {
    let nextMessage = choice.effect;

    setMessages((current) => [...current, `${choice.label}: ${nextMessage}`]);
    setEventIndex((value) => value + 1);
  };

  const stateMachine = useMemo(() => new StateMachine(team, new Season(1, false, false)), [team]);
  stateMachine.nextState();

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Rogue Fulbo</p>
          <h1>{team.name}</h1>
        </div>
        <div className="topbar-stats">
          <span>Season {team.season}</span>
          <span>Budget: {team.budget.toLocaleString()}</span>
        </div>
      </header>

      <main className="main-grid" id="main">
        <section className="panel panel-large">
          <div className="panel-header">
            <h2>Team Sheet</h2>
            <p>Set your starting XI.</p>
          </div>

          <div className="pitch">
            <div className="pitch-line">
                <PlayerChip player={team.goalkeeper} type="lineUp" team={team} setTeam={setTeam}></PlayerChip>
            </div>
            <div className="pitch-line">
              {team.defenders.map((player) => (
                <PlayerChip player={player} type="lineUp" team={team} setTeam={setTeam}></PlayerChip>
              ))}
            </div>
            <div className="pitch-line">
              {team.midfielders.map((player) => (
                <PlayerChip player={player} type="lineUp" team={team} setTeam={setTeam}></PlayerChip>
              ))}
            </div>
            <div className="pitch-line">
              {team.forwards.map((player) => (
                <PlayerChip player={player} type="lineUp" team={team} setTeam={setTeam}></PlayerChip>
              ))}
            </div>
          </div>
          <div className="player-menu hidden" id="player-menu">
              <span id="substitute-button">🔁</span>
              <span id="info-button">ℹ️</span>
              <span id="sell-button">❌</span>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2>Season Snapshot</h2>
            <p>Current squad quality and outlook.</p>
          </div>
          <ul className="stats-list">
            <li>Average squad rating: {averageStats}</li>
            {team.squad.map((player) => (
              <PlayerChip player={player} type="list" team={team} setTeam={setTeam}></PlayerChip>
            ))}
          </ul>
          <div className="message-box" role="log" aria-live="polite">
            {messages.map((entry, index) => (
              <div key={`${entry}-${index}`} className="message-entry">
                {entry}
              </div>
            ))}
          </div>
        </section>

        <section className="panel panel-wide">
          <div className="panel-header">
            <h2>Decision Screen</h2>
            <p>{currentEvent.title}</p>
          </div>
          <p className="event-description">{currentEvent.description}</p>
          <div className="choice-grid">
            {currentEvent.choices.map((choice) => (
              <button key={choice.id} onClick={() => handleChoice(choice)}>
                <strong>{choice.label}</strong>
                <span>{choice.effect}</span>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
