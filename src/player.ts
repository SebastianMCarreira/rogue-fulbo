import playerGeneration from './player-generation.json';

export function randomInt(min: number, max: number): number {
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
  SB = 'SB'
}

export type PeakAge = 24 | 28 | 32 | 35;

export class Player {
  readonly position: Position;
  private peakAge: PeakAge;
  private potential: number;

  age: number;
  ovr: number;
  name: string;
  id: string;

  constructor(position: Position, age: number) {
    if (age < 16 || age > 40) {
      throw new Error('Age must be between 16 and 40.');
    }

    this.name = playerGeneration.names[Math.floor(Math.random() * playerGeneration.names.length)] + ' ' + playerGeneration.lastnames[Math.floor(Math.random() * playerGeneration.lastnames.length)];
    this.id = crypto.randomUUID();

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

    if (r < 0.40) return randomInt(65, 75);
    if (r < 0.75) return randomInt(76, 80);
    if (r < 0.93) return randomInt(81, 89);
    if (r < 0.99) return randomInt(90, 97);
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

  getOvrCategory(): string {
    if (this.ovr >= 90) {
      return "90"
    } else if (this.ovr >= 80) {
      return "80"
    } else if (this.ovr >= 70) {
      return "70"
    } else if (this.ovr >= 60) {
      return "60"
    } else if (this.ovr >= 50) {
      return "50"
    }
    return "40"
  }

  setPeakAge(newPeakAge: PeakAge): void {
    this.peakAge = newPeakAge;
    this.ovr = Math.round(this.calculateOvr());
  }

  setPotential(newPotential: number): void {
    this.potential = newPotential;
    this.ovr = Math.round(this.calculateOvr());
  }

  clone(): Player {
    const clonedPlayer = new Player(this.position, this.age);
    clonedPlayer.name = this.name;
    clonedPlayer.id = this.id;
    clonedPlayer.setPeakAge(this.peakAge);
    clonedPlayer.setPotential(this.potential);
    clonedPlayer.ovr = this.ovr;
    return clonedPlayer;
  }
}
