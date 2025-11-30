# Multiplayer Pixel Arena

A fast, lightweight top-down multiplayer arena game built with Node.js, Socket.io, and HTML5 Canvas.

![Screenshot Placeholder](https://via.placeholder.com/800x600?text=Gameplay+Screenshot)

## Tech Stack

*   **Frontend**: HTML5 Canvas, Vanilla JavaScript, CSS3
*   **Backend**: Node.js, Express, Socket.io
*   **Architecture**: Authoritative Server with Client-side Interpolation

## Features

*   **Real-time Multiplayer**: Smooth movement using WebSocket synchronization.
*   **Tagging Mechanic**: Collide with other players to tag them and score points.
*   **Respawn System**: Tagged players are teleported to a random safe spot.
*   **Leaderboard**: Live tracking of top scores.
*   **Retro Aesthetics**: Pixel-art style with particle effects and animations.

## How to Run Locally

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Start the Server**:
    ```bash
    npm start
    ```
    Or for development with auto-restart:
    ```bash
    npm run dev
    ```

3.  **Play**:
    Open [http://localhost:3000](http://localhost:3000) in your browser. Open multiple tabs to simulate multiple players.

## Architectural Flow

1.  **Client Input**: Player presses keys (WASD/Arrows). Client sends input state to Server via Socket.io.
2.  **Server Processing**: Server validates input, updates player position, checks collisions (Tagging), and updates scores.
3.  **Broadcast**: Server broadcasts the entire game state (all players) to all connected clients at 60 ticks per second.
4.  **Client Rendering**: Client receives state, interpolates player positions for smoothness, and renders the frame using Canvas 2D.

## Future Improvements

*   [ ] Chat system
*   [ ] Power-ups (Speed boost, Shield)
*   [ ] Multiple game rooms
*   [ ] Mobile touch controls
