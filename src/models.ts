import teamsData from './teams.json';
import playerGeneration from './player-generation.json';

export const TURN_LENGTH_TIME = 5;

function wait(s: number) {
  return new Promise((resolve) => setTimeout(resolve, s * 1000));
}

export class StateMachine {
  private state: string = 'initialize';

  constructor(
    public team: Team,
    public season: Season,
  ) {}

  pause() {
    this.nextState();
  }

  window(type: 'summer' | 'winter') {
    this.nextState();
  }

  matchday(type: 'league' | 'int-cup' | 'nat-cup' | 'club-wc' | 'null', rivalTeam: RivalTeam, bigGame: boolean) {
    this.nextState();
  }

  postMatch() {
    this.nextState();
  }

  seasonStart() {
    this.nextState();
  }

  matchBlock(type: 'league' | 'int-cup' | 'nat-cup' | 'club-wc' | 'null', rivalTeams: RivalTeam[], bigGame: boolean) {
    for (const rivalTeam of rivalTeams) {
      console.log(`Match against ${rivalTeam.name} (${type})`);
    }
    this.nextState();
  }

  postSeason() {
    this.season = new Season(this.season.year + 1, false, false);
    console.log('Initializing next season');
    this.nextState();
  }

  checkEndgame() {
    this.nextState();
  }

  nextState() {
    wait(TURN_LENGTH_TIME).then(() => {
      if (this.state === 'initialize') {
        this.state = 'start';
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
        this.state = 'start';
        console.log('Starting new season...');
        this.nextState();
      }
    });
  }
}

export class Season {
  private leagueRivals: RivalTeam[] = [];
  private leaguePoints: number = 0;
  private intCupRivals: RivalTeam[] = [];
  private intCupGroupMatches: RivalTeam[] = [];
  private intCupKnockoutRivals: RivalTeam[] = [];
  private natCupRivals: RivalTeam[] = [];
  private clubWCRivals: RivalTeam[] = [];
  private clubWCGroupMatches: RivalTeam[] = [];
  private clubWCKnockoutRivals: RivalTeam[] = [];
  private matchBlocks: { type: 'league' | 'int-cup' | 'nat-cup' | 'club-wc' | 'null'; rivalTeams: RivalTeam[]; bigGame: boolean }[] = [];

  constructor(
    public year: number,
    public playsIntCup: boolean,
    public playsNatCup: boolean,
  ) {
    this.leagueRivals = teamsData.league.rivals;
    this.matchBlocks = [
      {
        type: 'league',
        rivalTeams: this.getLeagueRivals(1),
        bigGame: false,
      },
    ];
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

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export type RivalTeam = {
  name: string;
  stats: {
    def: number;
    med: number;
    atk: number;
  };
};

export enum Position {
  GK = 'GK',
  DF = 'DF',
  MF = 'MF',
  FW = 'FW',
}

export type PeakAge = 24 | 28 | 32 | 35;

export class Player {
  readonly position: Position;
  readonly peakAge: PeakAge;
  readonly potential: number;

  age: number;
  ovr: number;
  name: string;

  constructor(position: Position, age: number) {
    if (age < 16 || age > 40) {
      throw new Error('Age must be between 16 and 40.');
    }

    this.name = playerGeneration.names[Math.floor(Math.random() * playerGeneration.names.length)] + ' ' + playerGeneration.lastnames[Math.floor(Math.random() * playerGeneration.lastnames.length)];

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

    if (r < 0.40) return randomInt(55, 69);
    if (r < 0.75) return randomInt(70, 79);
    if (r < 0.93) return randomInt(80, 89);
    if (r < 0.99) return randomInt(90, 94);
    return randomInt(95, 99);
  }

  private calculateOvr(): number {
    const START_AGE = 16;
    const START_PERCENT = 0.45;

    const startingStat = this.potential * START_PERCENT;

    if (this.age <= this.peakAge) {
      const progress = (this.age - START_AGE) / (this.peakAge - START_AGE);

      return startingStat + (this.potential - startingStat) * progress;
    }

    let stat = this.potential;

    for (let yearsPastPeak = 0; yearsPastPeak < this.age - this.peakAge; yearsPastPeak++) {
      const loss = 0.25 + 0.15 * yearsPastPeak;
      stat -= loss;
    }

    return Math.max(stat, 1);
  }

  ageUp(): boolean {
    if (this.age >= 40) {
      return false;
    }

    this.age++;
    this.ovr = Math.round(this.calculateOvr());
    return true;
  }

  shortName(): string {
    return this.name[0] + '. ' + this.name.split(' ')[1];
  }
}

export class Team {
  public squad: Player[] = [];
  public lineUp: Player[] = [];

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
    ];

    this.lineUp = this.getBestsByPosition(1, Position.GK).concat(
      this.getBestsByPosition(4, Position.DF).concat(
        this.getBestsByPosition(3, Position.MF).concat(
          this.getBestsByPosition(3, Position.FW),
        ),
      ),
    );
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
      { ovr: 0 },
    );

    return Math.round(total.ovr / this.squad.length);
  }

  getBestsByPosition(bestX: number, position: Position): Player[] {
    return this.squad
      .filter((player) => player.position === position)
      .sort((a, b) => b.ovr - a.ovr)
      .slice(0, bestX);
  }
}

export class EventChoice {
  constructor(public id: string, public label: string, public effect: string) {}
}

export class GameEvent {
  constructor(public title: string, public description: string, public choices: EventChoice[]) {}
}
