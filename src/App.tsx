import { useMemo, useState } from 'react';
import teamsData from './teams.json';

const TURN_LENGTH_TIME = 5;

function wait(s: number) {
    return new Promise((resolve) => setTimeout(resolve, s * 1000));
}

class StateMachine {
    private state: string = "start"
    constructor(
        public team: Team,
        public season: Season,
      ) {}

    pause() {
      this.nextState()
    }

    window(type: 'summer' | 'winter') {
      this.nextState()
    }

    matchday(type: 'league' | 'int-cup' | 'nat-cup' | 'club-wc' | 'null', rivalTeam: RivalTeam, bigGame: boolean) {
      this.nextState()
    }

    postMatch() {
      this.nextState()
    }

    seasonStart() {
      this.nextState()
    }

    matchBlock(type: 'league' | 'int-cup' | 'nat-cup' | 'club-wc' | 'null', rivalTeams: RivalTeam[], bigGame: boolean) {
      for (const rivalTeam of rivalTeams) {
        console.log(`Match against ${rivalTeam.name} (${type})`);
      }
      this.nextState()
    }

    postSeason() {
      this.season = new Season(this.season.year + 1, false, false)
      console.log('Initializing next season');
      this.nextState()
    }

    checkEndgame() {
      this.nextState()
    }

    nextState() {
      wait(TURN_LENGTH_TIME).then(() => {
        if (this.state === 'start') {
            this.state = 'summer-window';
            console.log('Starting summer transfer window...');
            this.window('summer');
        } else if (this.state === 'summer-window') {
            this.state = 'season-start';
            console.log('Starting the season...');
            this.seasonStart();
        } else if (this.state === 'season-start') {
            this.state = 'matchday';  
            console.log('Starting matchday...');
            const matchBlock = this.season.getNextMatchBlock();
            this.matchBlock(matchBlock.type, matchBlock.rivalTeams, matchBlock.bigGame);
        } else if (this.state === 'matchday') {
            this.state = 'post-match';
            console.log('Matchday completed. Processing post-match...');
            this.postMatch();
        } else if (this.state === 'post-match') {
            const matchBlock = this.season.getNextMatchBlock();
            if (matchBlock.type === 'null') {
              this.state = 'post-season';
              console.log('No more matches left in the season. Processing post-season...');
              this.postSeason();
            } else {
              this.state = 'matchday';
              console.log('Starting matchday...');
              this.matchBlock(matchBlock.type, matchBlock.rivalTeams, matchBlock.bigGame);
            }
        } else if (this.state === 'post-season') {
          this.state = 'start'
          console.log('Starting new season...');
          this.nextState();
        }
      })
    }
}

class Season {
    private leagueRivals: RivalTeam[] = []
    private leaguePoints: number = 0
    private intCupRivals: RivalTeam[] = []
    private intCupGroupMatches: RivalTeam[] = []
    private intCupKnockoutRivals: RivalTeam[] = []
    private natCupRivals: RivalTeam[] = []
    private clubWCRivals: RivalTeam[] = []
    private clubWCGroupMatches: RivalTeam[] = []
    private clubWCKnockoutRivals: RivalTeam[] = []
    private matchBlocks: { type: 'league' | 'int-cup' | 'nat-cup' | 'club-wc' | 'null'; rivalTeams: RivalTeam[]; bigGame: boolean }[] = []
    
    constructor(
        public year: number,
        public playsIntCup: boolean,
        public playsNatCup: boolean
    ) {
        this.leagueRivals = teamsData.league.rivals;
        // this.intCupGroupMatches = [
        //     this.intCupRivals[0],
        //     this.intCupRivals[1],
        //     this.intCupRivals[2],
        //     this.intCupRivals[0],
        //     this.intCupRivals[1],
        //     this.intCupRivals[2],
        // ]
        this.matchBlocks = [
          {
            type: 'league',
            rivalTeams: this.getLeagueRivals(1),
            bigGame: false
          }
        ]
    }

    getLeagueRivals(amount: number): RivalTeam[] {
        return this.leagueRivals.slice(0, amount);
    }

    getIntCupGroupMatches(): RivalTeam[] {
        return this.intCupGroupMatches.slice(0, 2);
    }

    getNextMatchBlock(): { type: 'league' | 'int-cup' | 'nat-cup' | 'club-wc' | 'null'; rivalTeams: RivalTeam[]; bigGame: boolean } {
        return this.matchBlocks.pop() || { type: 'null', rivalTeams: [], bigGame: false }; 
    }
}

type RivalTeam = {
    name: string;
    stats: {
        def: number;
        med: number;
        atk: number;
    };
};

type PlayerPosition = 'GK' | 'DF' | 'MF' | 'FW';

class Player {
  constructor(
    public id: number,
    public name: string,
    public position: PlayerPosition,
    public def: number,
    public med: number,
    public atk: number,
    public cost: number
  ) {}

  getOverallScore(): number {
    return this.def + this.med + this.atk;
  }

  getAverageScore(): number {
    return Math.round(this.getOverallScore() / 3);
  }
}

class Team {
  constructor(
    public name: string,
    public budget: number,
    public season: number,
    public formation: '4-3-3' = '4-3-3',
    public squad: Player[] = []
  ) {}

  addPlayer(player: Player): boolean {
    if (this.budget < player.cost) {
      return false;
    }

    this.squad = [...this.squad, player];
    this.budget -= player.cost;
    return true;
  }

  getAverageStats() {
    const total = this.squad.reduce(
      (acc, player) => ({
        def: acc.def + player.def,
        med: acc.med + player.med,
        atk: acc.atk + player.atk,
      }),
      { def: 0, med: 0, atk: 0 }
    );

    return {
      def: Math.round(total.def / this.squad.length),
      med: Math.round(total.med / this.squad.length),
      atk: Math.round(total.atk / this.squad.length),
    };
  }
}

class EventChoice {
  constructor(public id: string, public label: string, public effect: string) {}
}

class GameEvent {
  constructor(public title: string, public description: string, public choices: EventChoice[]) {}
}

const initialSquad: Player[] = [
  new Player(1, 'Sergio Vega', 'GK', 82, 55, 20, 0),
  new Player(2, 'Mateo Cruz', 'DF', 81, 50, 18, 0),
  new Player(3, 'Luca Ortiz', 'DF', 78, 47, 16, 0),
  new Player(4, 'Nico Rios', 'DF', 79, 48, 17, 0),
  new Player(5, 'Tomás Leiva', 'DF', 77, 49, 15, 0),
  new Player(6, 'Bruno Salas', 'MF', 66, 86, 49, 0),
  new Player(7, 'Iker Mendez', 'MF', 68, 84, 51, 0),
  new Player(8, 'Dani Ferrer', 'MF', 65, 82, 47, 0),
  new Player(9, 'Ariel Sol', 'FW', 58, 71, 89, 0),
  new Player(10, 'Paolo Varela', 'FW', 57, 69, 87, 0),
  new Player(11, 'Javi Oliva', 'FW', 60, 74, 85, 0),
];

const transferTargets: Player[] = [
  new Player(101, 'Elías Marín', 'DF', 88, 55, 24, 3400000),
  new Player(102, 'Renzo Paredes', 'MF', 70, 91, 58, 4800000),
  new Player(103, 'Mauro Lazo', 'FW', 62, 72, 94, 5600000),
  new Player(104, 'César Navas', 'GK', 90, 60, 21, 4100000),
  new Player(105, 'Igor Tellez', 'MF', 72, 87, 64, 5200000),
];

const eventDeck: GameEvent[] = [
  new GameEvent(
    'Midweek Training Focus',
    'The squad needs a clear priority before the next fixture. Choose how to shape the week.',
    [
      new EventChoice('dev', 'Develop young talent', '+1 academy focus'),
      new EventChoice('tactics', 'Refine pressing tactics', '+1 tactical sharpness'),
      new EventChoice('match', 'Prepare for the derby', '+1 big-game readiness'),
    ]
  ),
  new GameEvent(
    'Transfer Window Surprise',
    'A scout has identified three interesting profiles. Each arrives with a price tag.',
    [
      new EventChoice('buy-1', 'Sign a defensive anchor', 'Add a center-back'),
      new EventChoice('buy-2', 'Buy a creative midfielder', 'Add a creator'),
      new EventChoice('buy-3', 'Pursue a lethal finisher', 'Add a striker'),
    ]
  ),
];

function App() {
  const [team, setTeam] = useState<Team>(new Team('Atlético Norte', 12000000, 1, '4-3-3', initialSquad));

  const [eventIndex, setEventIndex] = useState(0);
  const [messages, setMessages] = useState<string[]>(['Choose your first priority for the season.']);

  const currentEvent = eventDeck[eventIndex % eventDeck.length];

  const averageStats = useMemo(() => team.getAverageStats(), [team]);

  const handleChoice = (choice: EventChoice) => {
    let nextMessage = choice.effect;

    if (choice.id.startsWith('buy')) {
      const target = transferTargets[Math.floor(Math.random() * transferTargets.length)];
      const nextTeam = new Team(team.name, team.budget, team.season, team.formation, [...team.squad]);
      const wasAdded = nextTeam.addPlayer(target);

      if (wasAdded) {
        setTeam(nextTeam);
        nextMessage = `Signed ${target.name} for ${target.cost.toLocaleString()} credits.`;
      } else {
        nextMessage = `The board rejected ${target.name} because the budget is too tight.`;
      }
    }

    setMessages((current) => [...current, `${choice.label}: ${nextMessage}`]);
    setEventIndex((value) => value + 1);
  };

  const stateMachine = useMemo(() => new StateMachine(team, new Season(1, false, false)), [team]);
  stateMachine.nextState()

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
          <span>Formation: {team.formation}</span>
        </div>
      </header>

      <main className="main-grid">
        <section className="panel panel-large">
          <div className="panel-header">
            <h2>Team Sheet</h2>
            <p>4-3-3 shape with your current first XI.</p>
          </div>

          <div className="pitch">
            <div className="pitch-line">
              <div className="player-card goalkeeper">{team.squad[0]?.name} ({team.squad[0]?.getAverageScore()})</div>
            </div>
            <div className="pitch-line">
              <div className="player-card">{team.squad[1]?.name} ({team.squad[1]?.getAverageScore()})</div>
              <div className="player-card">{team.squad[2]?.name} ({team.squad[2]?.getAverageScore()})</div>
              <div className="player-card">{team.squad[3]?.name} ({team.squad[3]?.getAverageScore()})</div>
              <div className="player-card">{team.squad[4]?.name} ({team.squad[4]?.getAverageScore()})</div>
            </div>
            <div className="pitch-line">
              <div className="player-card">{team.squad[5]?.name} ({team.squad[5]?.getAverageScore()})</div>
              <div className="player-card">{team.squad[6]?.name} ({team.squad[6]?.getAverageScore()})</div>
              <div className="player-card">{team.squad[7]?.name} ({team.squad[7]?.getAverageScore()})</div>
            </div>
            <div className="pitch-line">
              <div className="player-card">{team.squad[8]?.name} ({team.squad[8]?.getAverageScore()})</div>
              <div className="player-card">{team.squad[9]?.name} ({team.squad[9]?.getAverageScore()})</div>
              <div className="player-card">{team.squad[10]?.name} ({team.squad[10]?.getAverageScore()})</div>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2>Season Snapshot</h2>
            <p>Current squad quality and outlook.</p>
          </div>
          <ul className="stats-list">
            <li><span>def</span><strong>{averageStats.def}</strong></li>
            <li><span>Chance gen.</span><strong>{averageStats.med}</strong></li>
            <li><span>Goal scoring</span><strong>{averageStats.atk}</strong></li>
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
