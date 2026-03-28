# Fortune Market Chatbot

An AI-powered chatbot for Fortune Market prediction markets on Base blockchain. The chatbot uses Claude AI to help users understand prediction markets, explore available markets, and discuss trading strategies.

## Features

- **Market Discovery**: Search and list all available prediction markets
- **Market Details**: Get comprehensive information about specific markets
- **Price Queries**: Check current market prices and implied probabilities
- **Swap Estimation**: Estimate outcomes of trading different tokens
- **Educational**: Explain prediction market mechanics at different complexity levels
- **Streaming Responses**: Real-time Claude AI responses with tool usage

## Architecture

### Frontend
- **Chat Interface** (`app/page.tsx`): Main chat UI built with React
- **Components**:
  - `ChatInterface.tsx`: Main chat container with message history
  - `ChatMessage.tsx`: Individual message display
  - `ChatInput.tsx`: Input form with send button

### Backend
- **Chat API** (`app/api/chat/route.ts`): Claude streaming endpoint with tool usage
- **Market APIs**:
  - `app/api/markets/list/route.ts`: List available markets
  - `app/api/markets/details/route.ts`: Get market details
  - `app/api/markets/search/route.ts`: Search markets
  - `app/api/markets/price/route.ts`: Get market prices
  - `app/api/markets/swap-estimate/route.ts`: Estimate swaps

### Utilities
- **ContractReader** (`lib/contractReader.ts`): Reads FortuneMarket contract data via RPC
- **Claude Tools** (`lib/claudeTools.ts`): Tool definitions for Claude to use

## Setup

### 1. Environment Variables

Copy `.env.example` to `.env.local` and fill in the required variables:

```bash
# Required
ANTHROPIC_API_KEY=your_api_key_here
MARKET_FACTORY_ADDRESS=0x...
BASE_RPC_URL=https://mainnet.base.org
```

### 2. Get API Keys

- **Anthropic API Key**: Get from [console.anthropic.com](https://console.anthropic.com)
- **Base RPC URL**: Use the public endpoint or your own node
- **Market Factory Address**: Get from your Fortune Market deployment

### 3. Install Dependencies

```bash
npm install
```

### 4. Run Development Server

```bash
npm run dev
```

The chatbot will be available at `http://localhost:3000`

## How It Works

1. **User sends message**: The chat interface sends the message to `/api/chat`
2. **Claude processes**: Claude AI analyzes the message and may call tools
3. **Tools fetch data**: Market tools fetch data from:
   - Smart contract via ContractReader
   - Market APIs for computed data
4. **Response streams**: Claude generates a response with streaming
5. **UI updates**: Messages appear in real-time as they stream

### Claude Tools Available

- `getMarkets`: List available markets
- `getMarketDetails`: Get specific market information
- `searchMarkets`: Search for markets by question
- `getMarketPrice`: Get market prices and implied probability
- `estimateSwap`: Estimate swap outputs
- `explainMarketMechanics`: Educational explanations

## Development

### Project Structure

```
app/
├── api/
│   ├── chat/               # Chat streaming endpoint
│   └── markets/           # Market data endpoints
├── layout.tsx             # Root layout
├── page.tsx               # Main chat page
└── globals.css            # Tailwind styles

components/
├── ChatInterface.tsx      # Main chat component
├── ChatMessage.tsx        # Message display
└── ChatInput.tsx          # Input form

lib/
├── contractReader.ts      # Contract data reader
├── claudeTools.ts         # Claude tool definitions
└── marketConstants.ts     # Market configuration
```

### Adding New Tools

1. Define the tool in `lib/claudeTools.ts`:

```typescript
export const marketTools = {
  myNewTool: tool({
    description: 'What this tool does',
    parameters: z.object({
      param1: z.string().describe('Parameter description'),
    }),
    execute: async ({ param1 }) => {
      // Implementation
      return result;
    },
  }),
};
```

2. Create corresponding API endpoint if needed

3. Claude will automatically use it based on context

### Extending Contract Reader

The `ContractReader` class handles RPC calls. To add more contract reading:

```typescript
async getMyData(marketAddress: string): Promise<MyData> {
  const market = new ethers.Contract(
    marketAddress,
    MY_ABI,
    this.provider
  );
  // Read data...
}
```

## Styling

The chatbot uses Tailwind CSS with custom design tokens:

- **Primary**: Blue (`--primary: 221 83% 53%`)
- **Secondary**: Dark blue (`--secondary: 215 28% 17%`)
- **Accent**: Yellow (`--accent: 46 93% 54%`)
- **Background/Foreground**: Light/dark theme support

Edit `globals.css` to customize colors.

## Limitations & Future Work

Current placeholders that need implementation:

1. **Price Calculation** (`api/markets/price/route.ts`): Needs actual pool data reading
2. **Swap Estimation** (`api/markets/swap-estimate/route.ts`): Needs Uniswap v4 swap logic
3. **Tool Responses**: Currently return mock data for demonstration

Future enhancements:

- Real-time market data subscriptions
- User wallet integration
- Transaction execution directly from chat
- Market creation via chatbot
- Advanced analytics and backtesting

## Troubleshooting

### "MARKET_FACTORY_ADDRESS not configured"
- Add `MARKET_FACTORY_ADDRESS` to your `.env.local`

### "Failed to fetch markets"
- Verify `BASE_RPC_URL` is accessible
- Check `MARKET_FACTORY_ADDRESS` is a valid contract

### Claude not using tools
- Ensure `ANTHROPIC_API_KEY` is valid
- Check network tab to see tool call responses
- Verify tool parameters match the schema

## License

MIT
