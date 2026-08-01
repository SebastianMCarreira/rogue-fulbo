import { Player, Position } from './player'
import { Team } from './team'

type PlayerChipProps = {
    player: Player;
    type: string;
    team: Team;
    setTeam?: React.Dispatch<React.SetStateAction<Team>>;
};

export function PlayerChip({ player, type, team, setTeam }: PlayerChipProps) {
    return (
        <div
            className="player-card" onClick={() => {select(player.id, team, setTeam)}}
            id={player.id}
        >   
            <span className={`player-position ${
                type === "lineUp" ? "hidden" : ""
            }`}>{player.position}</span> {player.shortName()} <span className={`player-ovr player-ovr-${
                player.getOvrCategory()
            }`}>{player.ovr}</span>
        </div>
    );
}



function select(playerId, team, setTeam): void {
    const playerMenu = document.getElementById("player-menu");
    const playerChip = document.getElementById(playerId);
    if (!globalThis.runningSubstitution) {
        if (globalThis.selectedPlayerA === playerId) {
            closePlayerMenu()
        } else {
            playerChip.appendChild(playerMenu);
            playerMenu.className = "player-menu"
            globalThis.selectedPlayerA = playerId;
            const subButton = document.getElementById("substitute-button");
            subButton.onclick = () => {substitute(playerId)}
        }
    } else {
        if (globalThis.selectedPlayerB === undefined) {
            console.error("Something went wrong!!!!!!!!!!!!!!!!!!!!!!!!!!!!!")
        }
        team.substitute(playerId, globalThis.selectedPlayerB);
        const newTeam = team.clone();
        setTeam(newTeam);
        closePlayerMenu()
        globalThis.runningSubstitution = false;
        globalThis.selectedPlayerB = undefined;
    }
}

function closePlayerMenu(): void {
    const playerMenu = document.getElementById("player-menu");
    document.getElementById("main").appendChild(playerMenu);
    globalThis.selectedPlayerA = undefined;
    playerMenu.className = "player-menu hidden"
}

export function substitute(playerId): void {
    console.log("subbing player" + playerId)
    globalThis.runningSubstitution = true;
    globalThis.selectedPlayerB = playerId;
    closePlayerMenu()
}