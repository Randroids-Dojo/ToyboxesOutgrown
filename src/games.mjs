export const label = "Toyboxes Outgrown";
export const audience =
  "Games for teens and adults, some with blood and violence.";

export const games = [
  {
    id: "jax",
    name: "Jax's Jailbreak",
    genre: "Top-down shooter",
    platform: "Phone browser",
    art: "prison",
    artAlt:
      "Poster of Jax looking past a prison watchtower against a blazing orange sun.",
    intro:
      "Two thumbs, three guns. Fight through twelve timed rooms in six wings, then make a last stand at the main gate.",
    content: "Guns, blood",
    credit: "Jax's Jailbreak, a Toyboxes Outgrown game",
    play: "https://jaxs-jailbreak.vercel.app/",
    capture: {
      width: 1120,
      height: 1590,
      alt: "Jax in yellow faces a guard in a cellblock seen from above.",
    },
  },
  {
    id: "flatline",
    name: "Flatline",
    genre: "First-person shooter",
    platform: "Desktop",
    art: "mouse",
    artAlt: "Poster of a mouse detective in a rain-soaked city.",
    intro:
      "A hard-boiled mouse story. Shoot your way through an endless maze drawn like an old rubber-hose cartoon, then bank your cheddar for upgrades between runs.",
    controls: "Keyboard and mouse, with touch controls on phones",
    content: "Cartoon gun violence",
    play: "https://flatline-gamma.vercel.app/",
    capture: {
      width: 1280,
      height: 800,
      alt: "First-person view down a black and white brick corridor with the detective's health and ammo below.",
    },
  },
  {
    id: "not-again",
    name: "Not Again",
    genre: "First-person survival horror",
    art: "cabin",
    artAlt:
      "Poster of zombies approaching a boarded-up cabin in the moonlight.",
    intro:
      "You wake up in a bare cabin. Board up the openings as zombies come through the trees. Die, wake up and do it again.",
    status: "Prototype, not playable yet",
  },
];
