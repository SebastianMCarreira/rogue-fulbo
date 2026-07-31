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

  removeFromLineUp(player: Player) {
    let indexOf: number
    switch(player.position) {
      case Position.GK:
        this.goalkeeper = null;
        break;
      case Position.DF:
        indexOf = this.defenders.indexOf(player);
        this.defenders.splice(indexOf, 1);
        break;
      case Position.MF:
        indexOf = this.midfielders.indexOf(player);
        this.midfielders.splice(indexOf, 1);
        break;
      case Position.FW:
        indexOf = this.forwards.indexOf(player);
        this.forwards.splice(indexOf, 1);
        break;
    }
  }

  addToLineUp(player: Player) {
    switch(player.position) {
      case Position.GK:
        this.goalkeeper = player;
        break;
      case Position.DF:
        this.defenders.push(player);
        break;
      case Position.MF:
        this.midfielders.push(player);
        break;
      case Position.FW:
        this.forwards.push(player);
        break;
    }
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
    this.removeFromLineUp(subbedOutPlayer)
    this.addToLineUp(subbedInPlayer)
    this.printLineUp()
  }
}
