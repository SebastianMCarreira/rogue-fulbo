import { Player, Position, randomInt } from './player';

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
