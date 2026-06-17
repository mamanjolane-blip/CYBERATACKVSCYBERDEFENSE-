// Démo locale des achats "Robux" -> simulés en crédits, pas de vrai paiement ici.
const PAYMENTS = {
  prices: { skipLvl2: 99, skipLvl3: 299, skipLvl4: 599, skipLvl5: 999, bigBunker: 799, weaponsUnlock: 299 },
  robux: 1000, // solde de démo
  buy(key, cost, onOk) {
    if (this.robux < cost) { logMsg(`Robux insuffisants pour ${key}`); return false; }
    this.robux -= cost;
    onOk();
    logMsg(`Achat Robux: ${key} (-${cost} R$, reste ${this.robux})`);
    return true;
  },
};
