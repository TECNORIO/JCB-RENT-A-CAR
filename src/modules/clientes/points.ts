// Programa JCB Pontos. SIMULAÇÃO: o saldo oficial será calculado no servidor.
export const POINTS_PER_EURO_ONLINE = 1;
export const POINTS_PER_REWARD = 100;
export const REWARD_EUROS = 5;
export const REVIEW_POINTS = 50;
export const POINTS_VALIDITY_MONTHS = 24;

/** Só contam os euros inteiros pagos online. */
export const pointsForOnlinePayment = (paidOnline: number) =>
  Math.max(0, Math.floor(paidOnline)) * POINTS_PER_EURO_ONLINE;

export const discountForPoints = (points: number) =>
  Math.floor(Math.max(0, points) / POINTS_PER_REWARD) * REWARD_EUROS;

export const pointsToNextReward = (points: number) =>
  POINTS_PER_REWARD - (points % POINTS_PER_REWARD);
