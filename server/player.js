class Player {
  constructor(id) {
    this.id = id;
    this.x = Math.floor(Math.random() * 700) + 50;
    this.y = Math.floor(Math.random() * 500) + 50;
    this.color = `hsl(${Math.random() * 360}, 70%, 50%)`;
    this.score = 0;
    this.speed = 5;
    this.size = 20; // Size of the player square
    this.username = `Player ${id.substr(0, 4)}`;
    this.lastProcessedInput = 0;
  }

  respawn() {
    this.x = Math.floor(Math.random() * 700) + 50;
    this.y = Math.floor(Math.random() * 500) + 50;
  }
}

module.exports = Player;
