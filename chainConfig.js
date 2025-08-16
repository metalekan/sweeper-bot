// ES Module chainConfig.js - Multi-Chain EVM Configuration
import dotenv from 'dotenv';
dotenv.config();

const CHAIN_CONFIGS = {
    // Ethereum Mainnet
    ethereum: {
        chainId: 1,
        name: 'Ethereum',
        nativeCurrency: 'ETH',
        rpcUrls: [
            process.env.ETHEREUM_RPC_URL || 'https://eth-mainnet.alchemyapi.io/v2/YOUR_API_KEY',
            'https://mainnet.infura.io/v3/YOUR_API_KEY',
            'https://rpc.ankr.com/eth',
            'https://ethereum.publicnode.com',
            'https://eth.llamarpc.com'
        ],
        blockExplorer: 'https://etherscan.io',
        gasMultiplier: 1.1,
        maxGasPrice: '100000000000', // 100 Gwei
        tokens: {
            USDT: { address: '0xdAC17F958D2ee523a2206206994597C13D831ec7', decimals: 6 },
            USDC: { address: '0xA0b86a33E6AA5427466C7FE7C13D831ec7', decimals: 6 },
            DAI: { address: '0x6B175474E89094C44Da98b954EedeAC495271d0F', decimals: 18 },
            WETH: { address: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', decimals: 18 },
            WBTC: { address: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599', decimals: 8 },
            LINK: { address: '0x514910771AF9Ca656af840dff83E8264EcF986CA', decimals: 18 },
            UNI: { address: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984', decimals: 18 },
            AAVE: { address: '0x7Fc66500c84A76Ad7e9c93437bFc5Ac33E2DDaE9', decimals: 18 },
            COMP: { address: '0xc00e94Cb662C3520282E6f5717214004A7f26888', decimals: 18 },
            MKR: { address: '0x9f8F72aA9304c8B593d555F12eF6589cC3A579A2', decimals: 18 }
        }
    },
    
    // Binance Smart Chain
    bsc: {
        chainId: 56,
        name: 'Binance Smart Chain',
        nativeCurrency: 'BNB',
        rpcUrls: [
            process.env.BSC_RPC_URL || 'https://bsc-dataseed1.binance.org',
            'https://bsc-dataseed2.binance.org',
            'https://bsc-dataseed3.binance.org',
            'https://rpc.ankr.com/bsc',
            'https://bsc.publicnode.com'
        ],
        blockExplorer: 'https://bscscan.com',
        gasMultiplier: 1.05,
        maxGasPrice: '20000000000', // 20 Gwei
        tokens: {
            USDT: { address: '0x55d398326f99059fF775485246999027B3197955', decimals: 18 },
            USDC: { address: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d', decimals: 18 },
            BUSD: { address: '0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56', decimals: 18 },
            WBNB: { address: '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c', decimals: 18 },
            CAKE: { address: '0x0E09FaBB73Bd3Ade0a17ECC321fD13a19e81cE82', decimals: 18 },
            ADA: { address: '0x3EE2200Efb3400fAbB9AacF31297cBdD1d435D47', decimals: 18 },
            DOT: { address: '0x7083609fCE4d1d8Dc0C979AAb8c869Ea2C873402', decimals: 18 },
            MATIC: { address: '0xCC42724C6683B7E57334c4E856f4c9965ED682bD', decimals: 18 }
        }
    },
    
    // Polygon
    polygon: {
        chainId: 137,
        name: 'Polygon',
        nativeCurrency: 'MATIC',
        rpcUrls: [
            process.env.POLYGON_RPC_URL || 'https://polygon-mainnet.infura.io/v3/YOUR_API_KEY',
            'https://rpc-mainnet.maticvigil.com',
            'https://rpc.ankr.com/polygon',
            'https://polygon.publicnode.com',
            'https://polygon.llamarpc.com'
        ],
        blockExplorer: 'https://polygonscan.com',
        gasMultiplier: 1.1,
        maxGasPrice: '500000000000', // 500 Gwei
        tokens: {
            USDT: { address: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F', decimals: 6 },
            USDC: { address: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174', decimals: 6 },
            DAI: { address: '0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063', decimals: 18 },
            WMATIC: { address: '0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270', decimals: 18 },
            WETH: { address: '0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619', decimals: 18 },
            WBTC: { address: '0x1BFD67037B42Cf73acF2047067bd4F2C47D9BfD6', decimals: 8 },
            LINK: { address: '0x53E0bca35eC356BD5ddDFebbD1Fc0fD03FaBad39', decimals: 18 },
            UNI: { address: '0xb33EaAd8d922B1083446DC23f610c2567fB5180f', decimals: 18 }
        }
    },
    
    // Arbitrum One
    arbitrum: {
        chainId: 42161,
        name: 'Arbitrum One',
        nativeCurrency: 'ETH',
        rpcUrls: [
            process.env.ARBITRUM_RPC_URL || 'https://arb1.arbitrum.io/rpc',
            'https://arbitrum-mainnet.infura.io/v3/YOUR_API_KEY',
            'https://rpc.ankr.com/arbitrum',
            'https://arbitrum.publicnode.com',
            'https://arbitrum.llamarpc.com'
        ],
        blockExplorer: 'https://arbiscan.io',
        gasMultiplier: 1.05,
        maxGasPrice: '2000000000', // 2 Gwei
        tokens: {
            USDT: { address: '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9', decimals: 6 },
            USDC: { address: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831', decimals: 6 },
            DAI: { address: '0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1', decimals: 18 },
            WETH: { address: '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1', decimals: 18 },
            ARB: { address: '0x912CE59144191C1204E64559FE8253a0e49E6548', decimals: 18 },
            GMX: { address: '0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a', decimals: 18 },
            LINK: { address: '0xf97f4df75117a78c1A5a0DBb814Af92458539FB4', decimals: 18 },
            UNI: { address: '0xFa7F8980b0f1E64A2062791cc3b0871572f1F7f0', decimals: 18 }
        }
    },
    
    // Optimism
    optimism: {
        chainId: 10,
        name: 'Optimism',
        nativeCurrency: 'ETH',
        rpcUrls: [
            process.env.OPTIMISM_RPC_URL || 'https://mainnet.optimism.io',
            'https://optimism-mainnet.infura.io/v3/YOUR_API_KEY',
            'https://rpc.ankr.com/optimism',
            'https://optimism.publicnode.com',
            'https://optimism.llamarpc.com'
        ],
        blockExplorer: 'https://optimistic.etherscan.io',
        gasMultiplier: 1.05,
        maxGasPrice: '2000000000', // 2 Gwei
        tokens: {
            USDT: { address: '0x94b008aA00579c1307B0EF2c499aD98a8ce58e58', decimals: 6 },
            USDC: { address: '0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85', decimals: 6 },
            DAI: { address: '0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1', decimals: 18 },
            WETH: { address: '0x4200000000000000000000000000000000000006', decimals: 18 },
            OP: { address: '0x4200000000000000000000000000000000000042', decimals: 18 },
            SNX: { address: '0x8700dAec35aF8Ff88c16BdF0418774CB3D7599B4', decimals: 18 },
            LINK: { address: '0x350a791Bfc2C21F9Ed5d10980Dad2e2638ffa7f6', decimals: 18 },
            UNI: { address: '0x6fd9d7AD17242c41f7131d257212c54A0e816691', decimals: 18 }
        }
    },
    
    // Avalanche
    avalanche: {
        chainId: 43114,
        name: 'Avalanche',
        nativeCurrency: 'AVAX',
        rpcUrls: [
            process.env.AVALANCHE_RPC_URL || 'https://api.avax.network/ext/bc/C/rpc',
            'https://avalanche-mainnet.infura.io/v3/YOUR_API_KEY',
            'https://rpc.ankr.com/avalanche',
            'https://avalanche.publicnode.com',
            'https://avax.meowrpc.com'
        ],
        blockExplorer: 'https://snowtrace.io',
        gasMultiplier: 1.1,
        maxGasPrice: '50000000000', // 50 Gwei
        tokens: {
            USDT: { address: '0x9702230A8Ea53601f5cD2dc00fDBc13d4dF4A8c7', decimals: 6 },
            USDC: { address: '0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E', decimals: 6 },
            DAI: { address: '0xd586E7F844cEa2F87f50152665BCbc2C279D8d70', decimals: 18 },
            WAVAX: { address: '0xB31f66AA3C1e785363F0875A1B74E27b85FD66c7', decimals: 18 },
            WBTC: { address: '0x50b7545627a5162F82A992c33b87aDc75187B218', decimals: 8 },
            WETH: { address: '0x49D5c2BdFfac6CE2BFdB6640F4F80f226bc10bAB', decimals: 18 },
            LINK: { address: '0x5947BB275c521040051D82396192181b413227A3', decimals: 18 },
            UNI: { address: '0x8eBAf22B6F053dFFeaf46f4Dd9eFA95D89ba8580', decimals: 18 }
        }
    },
    
    // Fantom
    fantom: {
        chainId: 250,
        name: 'Fantom',
        nativeCurrency: 'FTM',
        rpcUrls: [
            process.env.FANTOM_RPC_URL || 'https://rpc.ftm.tools',
            'https://rpc.ankr.com/fantom',
            'https://fantom.publicnode.com',
            'https://rpcapi.fantom.network',
            'https://fantom.drpc.org'
        ],
        blockExplorer: 'https://ftmscan.com',
        gasMultiplier: 1.1,
        maxGasPrice: '200000000000', // 200 Gwei
        tokens: {
            USDC: { address: '0x04068DA6C83AFCFA0e13ba15A6696662335D5B75', decimals: 6 },
            USDT: { address: '0x049d68029688eAbF473097a2fC38ef61633A3C7A', decimals: 6 },
            DAI: { address: '0x8D11eC38a3EB5E956B052f67Da8Bdc9bef8Abf3E', decimals: 18 },
            WFTM: { address: '0x21be370D5312f44cB42ce377BC9b8a0cEF1A4C83', decimals: 18 },
            BOO: { address: '0x841FAD6EAe12c286d1Fd18d1d525DFfA75C7EFFE', decimals: 18 },
            SPIRIT: { address: '0x5Cc61A78F164885776AA610fb0FE1257df78E59B', decimals: 18 },
            WETH: { address: '0x74b23882a30290451A17c44f4F05243b6b58C76d', decimals: 18 },
            WBTC: { address: '0x321162Cd933E2Be498Cd2267a90534A804051b11', decimals: 8 }
        }
    },
    
    // Base
    base: {
        chainId: 8453,
        name: 'Base',
        nativeCurrency: 'ETH',
        rpcUrls: [
            process.env.BASE_RPC_URL || 'https://mainnet.base.org',
            'https://base-mainnet.infura.io/v3/YOUR_API_KEY',
            'https://rpc.ankr.com/base',
            'https://base.publicnode.com',
            'https://base.llamarpc.com'
        ],
        blockExplorer: 'https://basescan.org',
        gasMultiplier: 1.05,
        maxGasPrice: '2000000000', // 2 Gwei
        tokens: {
            USDC: { address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', decimals: 6 },
            WETH: { address: '0x4200000000000000000000000000000000000006', decimals: 18 },
            DAI: { address: '0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb', decimals: 18 },
            CBETH: { address: '0x2Ae3F1Ec7F1F5012CFEab0185bfc7aa3cf0DEc22', decimals: 18 },
            USDBC: { address: '0xd9aAEc86B65D86f6A7B5B1b0c42FFA531710b6CA', decimals: 6 }
        }
    },
    
    // Gnosis Chain (formerly xDai)
    gnosis: {
        chainId: 100,
        name: 'Gnosis Chain',
        nativeCurrency: 'xDAI',
        rpcUrls: [
            process.env.GNOSIS_RPC_URL || 'https://rpc.gnosischain.com',
            'https://rpc.ankr.com/gnosis',
            'https://gnosis.publicnode.com',
            'https://xdai-rpc.gateway.pokt.network'
        ],
        blockExplorer: 'https://gnosisscan.io',
        gasMultiplier: 1.1,
        maxGasPrice: '20000000000', // 20 Gwei
        tokens: {
            USDC: { address: '0xDDAfbb505ad214D7b80b1f830fcCc89B60fb7A83', decimals: 6 },
            USDT: { address: '0x4ECaBa5870353805a9F068101A40E0f32ed605C6', decimals: 6 },
            WETH: { address: '0x6A023CCd1ff6F2045C3309768eAd9E68F978f6e1', decimals: 18 },
            WBTC: { address: '0x8e5bBbb09Ed1ebdE8674Cda39A0c169401db4252', decimals: 8 }
        }
    }
};

// Helper functions
export function getChainConfig(chainName) {
    const config = CHAIN_CONFIGS[chainName.toLowerCase()];
    if (!config) {
        throw new Error(`Unsupported chain: ${chainName}`);
    }
    return config;
}

export function getAllChains() {
    return Object.keys(CHAIN_CONFIGS);
}

export function getChainByChainId(chainId) {
    return Object.values(CHAIN_CONFIGS).find(chain => chain.chainId === chainId);
}

export function getTokensForChain(chainName) {
    const config = getChainConfig(chainName);
    return config ? config.tokens : {};
}

export function getRpcUrls(chainName) {
    const config = getChainConfig(chainName);
    return config ? config.rpcUrls.filter(url => !url.includes('YOUR_API_KEY')) : [];
}

export function getSupportedTokens() {
    const allTokens = new Set();
    Object.values(CHAIN_CONFIGS).forEach(chain => {
        Object.keys(chain.tokens).forEach(token => allTokens.add(token));
    });
    return Array.from(allTokens).sort();
}

export function validateChainConfig(chainName) {
    try {
        const config = getChainConfig(chainName);
        const validRpcs = getRpcUrls(chainName);
        
        return {
            isValid: validRpcs.length > 0,
            config: config,
            validRpcCount: validRpcs.length,
            tokenCount: Object.keys(config.tokens).length
        };
    } catch (error) {
        return {
            isValid: false,
            error: error.message
        };
    }
}

export { CHAIN_CONFIGS };