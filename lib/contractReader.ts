import { ethers } from 'ethers';

// Contract ABIs (minimal interfaces for reading data)
const FACTORY_ABI = [
  'function getMarketCount() public view returns (uint256)',
  'function getMarket(uint256 index) public view returns (address)',
  'function markets(uint256 index) public view returns (address)',
];

const MARKET_ABI = [
  'function marketQuestion() public view returns (string)',
  'function marketNotes() public view returns (string)',
  'function state() public view returns (uint8)', // 0=Created, 1=Open, 2=Resolved, 3=Complete
  'function outcomeYes() public view returns (bool)',
  'function prizePoolUSDC() public view returns (uint256)',
  'function yesToken() public view returns (address)',
  'function noToken() public view returns (address)',
  'function resolvedBlock() public view returns (uint256)',
  'function totalClaimedUSDC() public view returns (uint256)',
];

const TOKEN_ABI = [
  'function balanceOf(address account) public view returns (uint256)',
  'function totalSupply() public view returns (uint256)',
  'function symbol() public view returns (string)',
];

export interface MarketData {
  address: string;
  question: string;
  notes: string;
  state: 'Created' | 'Open' | 'Resolved' | 'Complete';
  outcomeYes: boolean;
  prizePoolUSDC: string;
  totalClaimedUSDC: string;
  yesTokenAddress: string;
  noTokenAddress: string;
  resolvedBlock: number;
}

export interface TokenInfo {
  address: string;
  symbol: string;
  totalSupply: string;
  decimals: number;
}

const STATE_MAP: Record<number, 'Created' | 'Open' | 'Resolved' | 'Complete'> = {
  0: 'Created',
  1: 'Open',
  2: 'Resolved',
  3: 'Complete',
};

export class ContractReader {
  private provider: ethers.JsonRpcProvider;
  private factoryAddress: string;

  constructor(rpcUrl: string, factoryAddress: string) {
    this.provider = new ethers.JsonRpcProvider(rpcUrl);
    this.factoryAddress = factoryAddress;
  }

  async getMarketCount(): Promise<number> {
    const factory = new ethers.Contract(
      this.factoryAddress,
      FACTORY_ABI,
      this.provider
    );
    const count = await factory.getMarketCount();
    return Number(count);
  }

  async getMarketAddresses(): Promise<string[]> {
    const count = await this.getMarketCount();
    const factory = new ethers.Contract(
      this.factoryAddress,
      FACTORY_ABI,
      this.provider
    );
    
    const addresses: string[] = [];
    for (let i = 0; i < count; i++) {
      try {
        const addr = await factory.markets(i);
        addresses.push(addr);
      } catch (e) {
        console.error(`Error fetching market ${i}:`, e);
      }
    }
    return addresses;
  }

  async getMarketData(marketAddress: string): Promise<MarketData | null> {
    try {
      const market = new ethers.Contract(
        marketAddress,
        MARKET_ABI,
        this.provider
      );

      const [question, notes, stateNum, outcomeYes, prizePool, yesToken, noToken, resolvedBlock, totalClaimed] =
        await Promise.all([
          market.marketQuestion(),
          market.marketNotes(),
          market.state(),
          market.outcomeYes(),
          market.prizePoolUSDC(),
          market.yesToken(),
          market.noToken(),
          market.resolvedBlock(),
          market.totalClaimedUSDC(),
        ]);

      return {
        address: marketAddress,
        question,
        notes,
        state: STATE_MAP[stateNum] || 'Created',
        outcomeYes,
        prizePoolUSDC: ethers.formatUnits(prizePool, 6),
        totalClaimedUSDC: ethers.formatUnits(totalClaimed, 6),
        yesTokenAddress: yesToken,
        noTokenAddress: noToken,
        resolvedBlock: Number(resolvedBlock),
      };
    } catch (e) {
      console.error(`Error reading market ${marketAddress}:`, e);
      return null;
    }
  }

  async getTokenInfo(tokenAddress: string): Promise<TokenInfo | null> {
    try {
      const token = new ethers.Contract(tokenAddress, TOKEN_ABI, this.provider);
      const [symbol, totalSupply] = await Promise.all([
        token.symbol(),
        token.totalSupply(),
      ]);

      return {
        address: tokenAddress,
        symbol,
        totalSupply: ethers.formatUnits(totalSupply, 18),
        decimals: 18,
      };
    } catch (e) {
      console.error(`Error reading token ${tokenAddress}:`, e);
      return null;
    }
  }

  async getAllMarketData(): Promise<MarketData[]> {
    const addresses = await this.getMarketAddresses();
    const markets: MarketData[] = [];

    for (const addr of addresses) {
      const data = await this.getMarketData(addr);
      if (data) {
        markets.push(data);
      }
    }

    return markets;
  }

  async searchMarkets(query: string): Promise<MarketData[]> {
    const allMarkets = await this.getAllMarketData();
    const lowerQuery = query.toLowerCase();

    return allMarkets.filter((market) =>
      market.question.toLowerCase().includes(lowerQuery) ||
      market.notes.toLowerCase().includes(lowerQuery)
    );
  }
}
