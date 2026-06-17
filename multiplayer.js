// Stub: en MVP le jeu tourne en solo local (IA passive en face).
// Point d'extension pour brancher WebSocket/Firebase plus tard sans toucher game.js.
const MULTIPLAYER = {
  connected: false,
  connect() { logMsg("Multijoueur désactivé (mode démo solo)."); },
  send() {},
};
