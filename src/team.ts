import { Player, Position, randomInt } from './player';

export class Team {
  public squad: Player[] = [];
  public goalkeeper: Player = null;
  public defenders: Player[] = [];
  public midfielders: Player[] = [];
  public forwards: Player[] = [];

  constructor(
    public name: string,
    public budget: number,
    public season: number,
    public formation: '4-3-3' = '4-3-3',
  ) {
    this.squad = [
      new Player(Position.GK, randomInt(25, 35)),
      new Player(Position.GK, randomInt(18, 35)),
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

    this.goalkeeper  = this.getBestsByPosition(1, Position.GK)[0];
    this.defenders   = this.getBestsByPosition(4, Position.DF);
    this.midfielders = this.getBestsByPosition(3, Position.MF);
    this.forwards    = this.getBestsByPosition(3, Position.FW);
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
    const selected = this.squad
      .filter((player) => player.position === position)
      .sort((a, b) => b.ovr - a.ovr)
      .slice(0, bestX);

    for (const player of selected) {
        const index = this.squad.indexOf(player);
        if (index !== -1) {
            this.squad.splice(index, 1);
        }
    }
    
    return selected;
  }

  getPlayerById(playerId: string) {
    const subIndex = this.squad.map((player) => { return player.id }).indexOf(playerId);
    const defIndex = this.defenders.map((player) => { return player.id }).indexOf(playerId);
    const midIndex = this.midfielders.map((player) => { return player.id }).indexOf(playerId);
    const fowIndex = this.forwards.map((player) => { return player.id }).indexOf(playerId);
    const isGoalie = this.goalkeeper.id === playerId;
    if (subIndex !== -1) {
      return this.squad[subIndex];
    }
    if (defIndex !== -1) {
      return this.defenders[defIndex]
    }
    if (midIndex !== -1) {
      return this.midfielders[midIndex]
    }
    if (fowIndex !== -1) {
      return this.forwards[fowIndex]
    }
    if (isGoalie) {
      return this.goalkeeper
    }
  }

  getPositionInTeam(player: Player) {
    const subIndex = this.squad.indexOf(player);
    if (subIndex !== -1) {
      return Position.SB
    }
    return player.position
  }

  printLineUp() {
    console.log(this.goalkeeper.shortName());
    console.log(this.defenders.map((player) => {return player.shortName()}))
    console.log(this.midfielders.map((player) => {return player.shortName()}))
    console.log(this.forwards.map((player) => {return player.shortName()}))
  }

  substitute(playerIdA: string, playerIdB: string) {
    console.log("SUBBING!!!")
    this.printLineUp()
    const playerA = this.getPlayerById(playerIdA);
    const playerB = this.getPlayerById(playerIdB);
    let subbedInPlayer: Player;
    let subbedOutPlayer: Player;

    if (this.getPositionInTeam(playerA) === Position.SB) {
      subbedInPlayer = playerA
      subbedOutPlayer = playerB
    } else {
      subbedInPlayer = playerB
      subbedOutPlayer = playerA
    }
    const subIndex = this.squad.indexOf(subbedInPlayer);
    this.squad.splice(subIndex, 1);
    this.squad.push(subbedOutPlayer)
    switch (subbedOutPlayer.position) {
      case Position.GK:
        this.goalkeeper = subbedInPlayer;
        break;
      case Position.DF:
        const defIndex = this.defenders.indexOf(subbedOutPlayer);
        this.defenders[defIndex] = subbedInPlayer;
        break;
      case Position.MF:
        const midIndex = this.midfielders.indexOf(subbedOutPlayer);
        this.midfielders[midIndex] = subbedInPlayer;
        break;
      case Position.FW:
        const fowIndex = this.forwards.indexOf(subbedOutPlayer);
        this.forwards[fowIndex] = subbedInPlayer;
        break;
    }
    this.squad[subIndex] = subbedOutPlayer;

  }

  clone(): Team {
    const clonedTeam = new Team(this.name, this.budget, this.season, this.formation);
    clonedTeam.squad = this.squad.map(player => player.clone());
    clonedTeam.goalkeeper = this.goalkeeper ? this.goalkeeper.clone() : null;
    clonedTeam.defenders = this.defenders.map(player => player.clone());
    clonedTeam.midfielders = this.midfielders.map(player => player.clone());
    clonedTeam.forwards = this.forwards.map(player => player.clone());
    return clonedTeam;
  }
}
