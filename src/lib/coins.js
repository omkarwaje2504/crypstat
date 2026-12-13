export const COINS = [
  { id: "bitcoin", name: "Bitcoin", color: "text-yellow-500", image: "https://assets.coingecko.com/coins/images/1/small/bitcoin.png" },
  { id: "cardano", name: "Cardano", color: "text-blue-700", image: "https://assets.coingecko.com/coins/images/975/small/cardano.png" },
  { id: "avalanche-2", name: "Avalanche", color: "text-red-700", image: "https://assets.coingecko.com/coins/images/12559/small/Avalanche_Circle_RedWhite_Trans.png" },
  { id: "binancecoin", name: "BNB", color: "text-yellow-700", image: "https://assets.coingecko.com/coins/images/825/small/bnb-icon2_2x.png" },
  { id: "decentraland", name: "Decentraland", color: "text-red-700", image: "https://assets.coingecko.com/coins/images/878/small/decentraland-mana.png" },
  { id: "dogecoin", name: "Dogecoin", color: "text-yellow-700", image: "https://assets.coingecko.com/coins/images/5/small/dogecoin.png" },
  { id: "ethereum", name: "Ethereum", color: "text-indigo-700", image: "https://assets.coingecko.com/coins/images/279/small/ethereum.png" },
  { id: "ripple", name: "XRP", color: "text-gray-700", image: "https://assets.coingecko.com/coins/images/44/small/xrp-symbol-white-128.png" },
  { id: "solana", name: "Solana", color: "text-purple-700", image: "https://assets.coingecko.com/coins/images/4128/small/solana.png" },
  { id: "tether", name: "Tether", color: "text-green-700", image: "https://assets.coingecko.com/coins/images/325/small/Tether.png" },
];

export const COIN_IDS = COINS.map((c) => c.id);

export function getCoin(id) {
  return COINS.find((c) => c.id === id) ?? null;
}
