export const CHAINS = {
  666666666: {
    chainId: 666666666,
    hexChainId: "0x27BC86AA",
    name: "Degen Chain",
    shortName: "Degen",
    rpcUrl: "https://rpc.degen.tips",
    explorerUrl: "https://explorer.degen.tips",
    nativeCurrency: {
      name: "Degen",
      symbol: "DEGEN",
      decimals: 18,
    },
    icon: "🟪",
    color: "#A855F7",
    isSource: true
  },
  8453: {
    chainId: 8453,
    hexChainId: "0x2105",
    name: "Base Mainnet",
    shortName: "Base",
    rpcUrl: "https://mainnet.base.org",
    explorerUrl: "https://basescan.org",
    nativeCurrency: {
      name: "Ether",
      symbol: "ETH",
      decimals: 18,
    },
    icon: "🔵",
    color: "#0052FF",
    isTarget: true
  },
  84532: {
    chainId: 84532,
    hexChainId: "0x14A34",
    name: "Base Sepolia",
    shortName: "Base Testnet",
    rpcUrl: "https://sepolia.base.org",
    explorerUrl: "https://sepolia.basescan.org",
    nativeCurrency: {
      name: "Sepolia Ether",
      symbol: "ETH",
      decimals: 18,
    },
    icon: "🔷",
    color: "#3B82F6",
    isTarget: true
  },
  31337: {
    chainId: 31337,
    hexChainId: "0x7A69",
    name: "Local Hardhat Simulation",
    shortName: "Localhost",
    rpcUrl: "http://127.0.0.1:8545",
    explorerUrl: "http://localhost:8545",
    nativeCurrency: {
      name: "Test ETH",
      symbol: "ETH",
      decimals: 18,
    },
    icon: "⚙️",
    color: "#10B981",
    isTarget: true,
    isSource: true
  }
};

export const DEGEN_SUNSET_DATE = new Date("2026-08-31T23:59:59Z");
