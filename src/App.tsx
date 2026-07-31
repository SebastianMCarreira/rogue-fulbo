import { useMemo, useState } from 'react';
import teamsData from './teams.json';
import playerGeneration from './player-generation.json';

const TURN_LENGTH_TIME = 5;

function wait(s: number) {
    return new Promise((resolve) => setTimeout(resolve, s * 1000));
}

class StateMachine {
    private state: string = "initialize"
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
        if (this.state === 'initialize'){
          this.state = 'start'
        }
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

function  randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

type RivalTeam = {
    name: string;
    stats: {
        def: number;
        med: number;
        atk: number;
    };
};

enum Position {
    GK = "GK",
    DF = "DF",
    MF = "MF",
    FW = "FW"
}

type PeakAge = 24 | 28 | 32 | 35;

class Player {
  readonly position: Position;
  readonly peakAge: PeakAge;
  readonly potential: number;
  
  age: number;
  ovr: number;
  name: string;

  constructor(position: Position, age: number) {
      if (age < 16 || age > 40) {
          throw new Error("Age must be between 16 and 40.");
      }

      this.name = playerGeneration.names[Math.floor(Math.random() * playerGeneration.names.length)] + " " + playerGeneration.lastnames[Math.floor(Math.random() * playerGeneration.lastnames.length)];

      this.position = position;
      this.age = age;

      this.peakAge = this.randomPeakAge();
      this.potential = this.randomPotential();

      this.ovr = Math.round(this.calculateOvr());
  }

  private randomPeakAge(): PeakAge {
      const r = Math.random();

      if (r < 0.15) return 24;
      if (r < 0.60) return 28;
      if (r < 0.90) return 32;
      return 35;
  }

  private randomPotential(): number {
      const r = Math.random();

      if (r < 0.40) return randomInt(55, 69); // Average
      if (r < 0.75) return randomInt(70, 79); // Good
      if (r < 0.93) return randomInt(80, 89); // Great
      if (r < 0.99) return randomInt(90, 94); // Elite
      return randomInt(95, 99);               // World class
  }

  private calculateOvr(): number {
      const START_AGE = 16;
      const START_PERCENT = 0.45;

      const startingStat = this.potential * START_PERCENT;

      if (this.age <= this.peakAge) {
          const progress =
              (this.age - START_AGE) /
              (this.peakAge - START_AGE);

          return (
              startingStat +
              (this.potential - startingStat) * progress
          );
      }

      // Decline
      let stat = this.potential;

      for (let yearsPastPeak = 0;
            yearsPastPeak < this.age - this.peakAge;
            yearsPastPeak++) {

          const loss = 0.25 + 0.15 * yearsPastPeak;
          stat -= loss;
      }

      return Math.max(stat, 1);
  }

  ageUp(): boolean { // returns false when the player is forced to retire
      if (this.age >= 40) {
          return false;
      }

      this.age++;
      this.ovr = Math.round(this.calculateOvr());
      return true;
  }
}

class Team {
  public squad: Player[] = []
  public lineUp: Player[] = []
  constructor(
    public name: string,
    public budget: number,
    public season: number,
    public formation: '4-3-3' = '4-3-3',
  ) {
    this.squad = [
      new Player(Position.GK, randomInt(25, 35)),
      new Player(Position.GK, randomInt(25, 35)),
      new Player(Position.DF, randomInt(18, 35)),
      new Player(Position.DF, randomInt(18, 35)),
      new Player(Position.DF, randomInt(18, 35)),
      new Player(Position.DF, randomInt(18, 35)),
      new Player(Position.DF, randomInt(18, 35)),
      new Player(Position.DF, randomInt(18, 35)),
      new Player(Position.MF, randomInt(18, 35)),
      new Player(Position.MF, randomInt(18, 35)),
      new Player(Position.MF, randomInt(18, 35)),
      new Player(Position.MF, randomInt(18, 35)),
      new Player(Position.MF, randomInt(18, 35)),
      new Player(Position.FW, randomInt(18, 35)),
      new Player(Position.FW, randomInt(18, 35)),
      new Player(Position.FW, randomInt(18, 35)),
      new Player(Position.FW, randomInt(18, 35)),
      new Player(Position.FW, randomInt(18, 35)),
    ]
    this.lineUp = this.getBestsByPosition(1, Position.GK).concat(
      this.getBestsByPosition(4, Position.DF).concat(
        this.getBestsByPosition(3, Position.MF).concat(
          this.getBestsByPosition(3, Position.FW)
        )
      )
    )
  }

  addPlayer(player: Player): boolean {

    this.squad = [...this.squad, player];
    this.budget -= 5;
    return true;
  }

  getAverageStats() {
    const total = this.squad.reduce(
      (acc, player) => ({
        ovr: acc.ovr + player.ovr,
      }),
      { ovr: 0 }
    );

    return Math.round(total.ovr / this.squad.length);
  }

  getBestsByPosition(bestX: number, position: Position): Player[] {
    return this.squad
        .filter(player => player.position === position)
        .sort((a, b) => b.ovr - a.ovr)
        .slice(0, bestX);
  }
}

class EventChoice {
  constructor(public id: string, public label: string, public effect: string) {}
}

class GameEvent {
  constructor(public title: string, public description: string, public choices: EventChoice[]) {}
}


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
  const [team, setTeam] = useState<Team>(new Team('Atlético Norte', 12000000, 1, '4-3-3'));

  const [eventIndex, setEventIndex] = useState(0);
  const [messages, setMessages] = useState<string[]>(['Choose your first priority for the season.']);

  const currentEvent = eventDeck[eventIndex % eventDeck.length];

  const averageStats = useMemo(() => team.getAverageStats(), [team]);

  const handleChoice = (choice: EventChoice) => {
    let nextMessage = choice.effect;

    // if (choice.id.startsWith('buy')) {
    //   const target = transferTargets[Math.floor(Math.random() * transferTargets.length)];
    //   const nextTeam = new Team(team.name, team.budget, team.season, team.formation, [...team.squad]);
    //   const wasAdded = nextTeam.addPlayer(target);

    //   if (wasAdded) {
    //     setTeam(nextTeam);
    //     nextMessage = `Signed ${target.name} for ${target.cost.toLocaleString()} credits.`;
    //   } else {
    //     nextMessage = `The board rejected ${target.name} because the budget is too tight.`;
    //   }
    // }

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
              <div className="player-card goalkeeper">{team.lineUp[0]?.name} ({team.squad[0]?.ovr})</div>
            </div>
            <div className="pitch-line">
              <div className="player-card">{team.lineUp[1]?.name} ({team.squad[1]?.ovr})</div>
              <div className="player-card">{team.lineUp[2]?.name} ({team.squad[2]?.ovr})</div>
              <div className="player-card">{team.lineUp[3]?.name} ({team.squad[3]?.ovr})</div>
              <div className="player-card">{team.lineUp[4]?.name} ({team.squad[4]?.ovr})</div>
            </div>
            <div className="pitch-line">
              <div className="player-card">{team.lineUp[5]?.name} ({team.squad[5]?.ovr})</div>
              <div className="player-card">{team.lineUp[6]?.name} ({team.squad[6]?.ovr})</div>
              <div className="player-card">{team.lineUp[7]?.name} ({team.squad[7]?.ovr})</div>
            </div>
            <div className="pitch-line">
              <div className="player-card">{team.lineUp[8]?.name} ({team.squad[8]?.ovr})</div>
              <div className="player-card">{team.lineUp[9]?.name} ({team.squad[9]?.ovr})</div>
              <div className="player-card">{team.lineUp[10]?.name} ({team.squad[10]?.ovr})</div>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2>Season Snapshot</h2>
            <p>Current squad quality and outlook.</p>
          </div>
          <ul className="stats-list">
            {team.squad.map((player) => 
                <li>[{player.position}] {player.name} ({player.ovr})</li>)}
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
