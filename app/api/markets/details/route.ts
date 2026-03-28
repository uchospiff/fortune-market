import { ContractReader } from '@/lib/contractReader';

const getContractReader = () => {
  const rpcUrl = process.env.BASE_RPC_URL || 'https://mainnet.base.org';
  const factoryAddress = process.env.MARKET_FACTORY_ADDRESS || '';
  
  if (!factoryAddress) {
    throw new Error('MARKET_FACTORY_ADDRESS not configured');
  }

  return new ContractReader(rpcUrl, factoryAddress);
};

export async function POST(req: Request) {
  try {
    const { marketAddress } = await req.json();
    
    if (!marketAddress || typeof marketAddress !== 'string') {
      return Response.json(
        { error: 'Invalid market address' },
        { status: 400 }
      );
    }

    const reader = getContractReader();
    const market = await reader.getMarketData(marketAddress);
    
    if (!market) {
      return Response.json(
        { error: 'Market not found' },
        { status: 404 }
      );
    }

    // Get token info
    const [yesTokenInfo, noTokenInfo] = await Promise.all([
      reader.getTokenInfo(market.yesTokenAddress),
      reader.getTokenInfo(market.noTokenAddress),
    ]);

    return Response.json({
      market,
      yesTokenInfo,
      noTokenInfo,
    });
  } catch (error) {
    console.error('Market details error:', error);
    return Response.json(
      { error: 'Failed to fetch market details', message: String(error) },
      { status: 500 }
    );
  }
}
