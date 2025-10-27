import useUserStore from "./module/user.js";
import useGameStore from "./module/game.js";

export default {
  user: useUserStore(),
  game: useGameStore(),
};
