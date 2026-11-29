/** Said in place of "These shortcuts", when it's run from these shortcuts. */
export const ALREADY_HERE_MESSAGES = [
  "You're already here.",
  "Already open. Have a look around!",
  "This is the place.",
  "Opening this, from this. Bold.",
  "You found it. Again.",
  "Still here, still shortcuts.",
  "It's shortcuts all the way down.",
  "Achievement unlocked: going nowhere.",
  "Press ? to open this. Oh, wait.",
  "Same list, same great shortcuts.",
  "Any more open and it'd be a mirror.",
  "Déjà vu, but with keyboard shortcuts.",
];

/** A random one, never the same as the one before, so each click shows a new one. */
export const pickAlreadyHereMessage = (previous?: string) => {
  const options = ALREADY_HERE_MESSAGES.filter(
    (message) => message !== previous,
  );

  return options[Math.floor(Math.random() * options.length)];
};
