import { defineStore } from "pinia";

const useGameStore = defineStore("gameData", {
  state() {
    return {
      game: {},
    };
  },
  actions: {
    setgameData(game) {
      this.game = game;
    },
  },
  persist: {
    storage: sessionStorage, // 存储方式
  },
});

export default useGameStore;
