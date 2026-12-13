/**
 * Every game's ID and display name. Kept apart from the game registry so server pages and the
 * progress store can name games without pulling in their code.
 */
export const GAME_TITLES: Record<string, string> = {
  "next-token-roulette": "Next-Token Roulette",
  "token-ninja": "Token Ninja",
  "merge-master": "Merge Master",
  "context-packer": "Context Packer",
  "fact-or-fabrication": "Fact or Fabrication",
  "latency-race": "Latency Race",
  "embedding-galaxy": "Embedding Galaxy",
  "turn-the-dial": "Turn the Dial",
  "turn-the-dial-top-p": "Turn the Dial: top-p",
  "limit-or-not": "Limit or Not",
  "api-playground": "API Playground",
  "attention-beams": "Attention Beams",
  "host-or-hosted": "Host or Hosted",
  "modality-match": "Modality Match",
  "model-matchmaker": "Model Matchmaker",
};
