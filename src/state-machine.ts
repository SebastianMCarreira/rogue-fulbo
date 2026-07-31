import teamsData from './teams.json';
import { Team } from './team';
import { RivalTeam } from './player';

export const TURN_LENGTH_TIME = 5;

function wait(s: number) {
  return new Promise((resolve) => setTimeout(resolve, s * 1000));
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
