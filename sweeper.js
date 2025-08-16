import { ethers } from 'ethers';
import dotenv from 'dotenv';
import { getChainConfig, getAllChains } from './chainConfig.js';

dotenv.config();

const {
    ADDRESS_RECEIVER,
    PRIVATE_KEY,
    CHAINS_TO_MONITOR = 'ethereum,polygon,arbitrum,optimism', // Default chains
    TOKENS_TO_MONITOR = 'USDT,USDC,DAI', // Default tokens
    GAS_LIMIT = '200000',
    ENABLE_NATIVE_SWEEP = 'true',
    MIN_BALANCE_THRESHOLD = '0.001', // Minimum balance to sweep (in native currency)
    MAX_GAS_PRICE_MULTIPLIER = '2.0',
    BLOCK_CONFIRMATIONS = '1'
} = process.env;

const ERC20_ABI = [
    "function balanceOf(address owner) view returns (uint256)",
    "function transfer(address to, uint256 amount) returns (bool)",
    "function decimals() view returns (uint8)",
    "function symbol() view returns (string)",
    "function name() view returns (string)"
];

class MultiChainSweeper {
    constructor() {
        this.providers = new Map();
        this.wallets = new Map();
        this.isRunning = false;
        this.activeChains = [];
        this.tokensToMonitor = [];
        this.stats = {
            totalSwepts: 0,
            totalValue: ethers.BigNumber.from(0),
            sweepsByChain: {},
            errors: 0
        };
        
        this.initializeChains();
    }
    
    async initializeChains() {
        const chainsToMonitor = CHAINS_TO_MONITOR.split(',').map(s => s.trim().toLowerCase());
        this.tokensToMonitor = TOKENS_TO_MONITOR.split(',').map(s => s.trim().toUpperCase());
        
        console.log('🔧 Initializing Multi-Chain Sweeper...');
        console.log(`📡 Monitoring chains: ${chainsToMonitor.join(', ')}`);
        console.log(`💰 Monitoring tokens: ${this.tokensToMonitor.join(', ')}`);
        
        for (const chainName of chainsToMonitor) {
            const config = getChainConfig(chainName);
            if (!config) {
                console.warn(`⚠️ Unknown chain: ${chainName}`);
                continue;
            }
            
            try {
                // Try multiple RPC URLs for redundancy
                let provider = null;
                for (const rpcUrl of config.rpcUrls) {
                    try {
                        const testProvider = new ethers.providers.JsonRpcProvider({
                            url: rpcUrl,
                            timeout: 10000
                        });
                        
                        // Test the connection
                        await testProvider.getBlockNumber();
                        provider = testProvider;
                        console.log(`✅ ${config.name}: Connected to ${rpcUrl}`);
                        break;
                    } catch (error) {
                        console.warn(`⚠️ ${config.name}: Failed to connect to ${rpcUrl}`);
                        continue;
                    }
                }
                
                if (!provider) {
                    console.error(`❌ ${config.name}: All RPC URLs failed`);
                    continue;
                }
                
                const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
                
                this.providers.set(chainName, provider);
                this.wallets.set(chainName, wallet);
                this.activeChains.push(chainName);
                this.stats.sweepsByChain[chainName] = { native: 0, tokens: 0, errors: 0 };
                
                console.log(`✅ ${config.name}: Wallet ${wallet.address}`);
            } catch (error) {
                console.error(`❌ Failed to initialize ${chainName}:`, error.message);
            }
        }
        
        console.log(`🎯 Successfully initialized ${this.activeChains.length} chains`);
    }
    
    async getCurrentGasPrice(chainName) {
        const provider = this.providers.get(chainName);
        const config = getChainConfig(chainName);
        
        try {
            const gasPrice = await provider.getGasPrice();
            const multipliedPrice = gasPrice.mul(Math.floor(config.gasMultiplier * 100)).div(100);
            
            // Cap gas price at maximum
            const maxGasPrice = ethers.BigNumber.from(config.maxGasPrice);
            return multipliedPrice.gt(maxGasPrice) ? maxGasPrice : multipliedPrice;
        } catch (error) {
            console.error(`❌ ${chainName}: Failed to get gas price:`, error.message);
            return null;
        }
    }
    
    async sweepNativeToken(chainName) {
        const wallet = this.wallets.get(chainName);
        const config = getChainConfig(chainName);
        const provider = this.providers.get(chainName);
        
        try {
            const balance = await provider.getBalance(wallet.address);
            const balanceFormatted = ethers.utils.formatEther(balance);
            const minThreshold = ethers.utils.parseEther(MIN_BALANCE_THRESHOLD);
            
            if (balance.lt(minThreshold)) {
                return false;
            }
            
            console.log(`💰 ${config.name}: ${config.nativeCurrency} detected: ${balanceFormatted}`);
            
            const gasPrice = await this.getCurrentGasPrice(chainName);
            if (!gasPrice) return false;
            
            const gasLimit = ethers.BigNumber.from(GAS_LIMIT);
            const gasRequired = gasLimit.mul(gasPrice);
            const withdrawAmount = balance.sub(gasRequired);
            
            if (withdrawAmount.lte(0)) {
                console.log(`⚠️ ${config.name}: Insufficient balance for gas costs`);
                return false;
            }
            
            // Estimate actual gas needed
            try {
                const estimatedGas = await wallet.estimateGas({
                    to: ADDRESS_RECEIVER,
                    value: withdrawAmount
                });
                
                // Use estimated gas if it's less than our limit
                const actualGasLimit = estimatedGas.lt(gasLimit) ? estimatedGas.mul(120).div(100) : gasLimit;
                const actualGasRequired = actualGasLimit.mul(gasPrice);
                const actualWithdrawAmount = balance.sub(actualGasRequired);
                
                if (actualWithdrawAmount.lte(0)) {
                    console.log(`⚠️ ${config.name}: Insufficient balance after gas estimation`);
                    return false;
                }
                
                const tx = await wallet.sendTransaction({
                    to: ADDRESS_RECEIVER,
                    value: actualWithdrawAmount,
                    gasPrice: gasPrice,
                    gasLimit: actualGasLimit
                });
                
                console.log(`🚀 ${config.name}: ${config.nativeCurrency} transaction sent: ${tx.hash}`);
                
                const receipt = await tx.wait(parseInt(BLOCK_CONFIRMATIONS));
                
                if (receipt.status === 1) {
                    const transferredAmount = ethers.utils.formatEther(actualWithdrawAmount);
                    console.log(`✅ ${config.name}: ${config.nativeCurrency} Success! Transferred: ${transferredAmount}`);
                    console.log(`🔗 ${config.blockExplorer}/tx/${tx.hash}`);
                    
                    this.stats.totalSwepts++;
                    this.stats.sweepsByChain[chainName].native++;
                    return true;
                } else {
                    console.log(`❌ ${config.name}: ${config.nativeCurrency} transaction failed`);
                    this.stats.sweepsByChain[chainName].errors++;
                    return false;
                }
            } catch (error) {
                console.error(`❌ ${config.name}: Gas estimation failed:`, error.message);
                this.stats.sweepsByChain[chainName].errors++;
                return false;
            }
        } catch (error) {
            console.error(`❌ ${config.name}: Native token sweep failed:`, error.message);
            this.stats.sweepsByChain[chainName].errors++;
            return false;
        }
    }
    
    async sweepToken(chainName, tokenSymbol, tokenInfo) {
        const wallet = this.wallets.get(chainName);
        const config = getChainConfig(chainName);
        const provider = this.providers.get(chainName);
        
        try {
            const tokenContract = new ethers.Contract(tokenInfo.address, ERC20_ABI, wallet);
            const balance = await tokenContract.balanceOf(wallet.address);
            
            if (balance.eq(0)) {
                return false;
            }
            
            const balanceFormatted = ethers.utils.formatUnits(balance, tokenInfo.decimals);
            console.log(`💰 ${config.name}: ${tokenSymbol} detected: ${balanceFormatted}`);
            
            // Check if we have enough native currency for gas
            const nativeBalance = await provider.getBalance(wallet.address);
            const gasPrice = await this.getCurrentGasPrice(chainName);
            if (!gasPrice) return false;
            
            const gasLimit = ethers.BigNumber.from(GAS_LIMIT);
            const gasRequired = gasLimit.mul(gasPrice);
            
            if (nativeBalance.lt(gasRequired)) {
                console.log(`⚠️ ${config.name}: Insufficient ${config.nativeCurrency} for gas`);
                return false;
            }
            
            // Estimate gas for token transfer
            let actualGasLimit = gasLimit;
            try {
                const estimatedGas = await tokenContract.estimateGas.transfer(ADDRESS_RECEIVER, balance);
                actualGasLimit = estimatedGas.lt(gasLimit) ? estimatedGas.mul(120).div(100) : gasLimit;
            } catch (error) {
                console.warn(`⚠️ ${config.name}: Gas estimation failed for ${tokenSymbol}, using default`);
            }
            
            const tx = await tokenContract.transfer(ADDRESS_RECEIVER, balance, {
                gasPrice: gasPrice,
                gasLimit: actualGasLimit
            });
            
            console.log(`🚀 ${config.name}: ${tokenSymbol} transaction sent: ${tx.hash}`);
            
            const receipt = await tx.wait(parseInt(BLOCK_CONFIRMATIONS));
            
            if (receipt.status === 1) {
                console.log(`✅ ${config.name}: ${tokenSymbol} Success! Transferred: ${balanceFormatted}`);
                console.log(`🔗 ${config.blockExplorer}/tx/${tx.hash}`);
                
                this.stats.totalSwepts++;
                this.stats.sweepsByChain[chainName].tokens++;
                return true;
            } else {
                console.log(`❌ ${config.name}: ${tokenSymbol} transaction failed`);
                this.stats.sweepsByChain[chainName].errors++;
                return false;
            }
        } catch (error) {
            if (error.message.includes('insufficient funds')) {
                console.log(`💸 ${config.name}: Insufficient ${config.nativeCurrency} for ${tokenSymbol} gas`);
            } else {
                console.error(`❌ ${config.name}: ${tokenSymbol} sweep failed:`, error.message);
            }
            this.stats.sweepsByChain[chainName].errors++;
            return false;
        }
    }
    
    async sweepChain(chainName) {
        const config = getChainConfig(chainName);
        let transfersMade = 0;
        
        console.log(`🔍 ${config.name}: Scanning for deposits...`);
        
        // Sweep tokens first (they're usually more valuable)
        const chainTokens = config.tokens;
        for (const tokenSymbol of this.tokensToMonitor) {
            if (chainTokens[tokenSymbol]) {
                const success = await this.sweepToken(chainName, tokenSymbol, chainTokens[tokenSymbol]);
                if (success) {
                    transfersMade++;
                    // Small delay between transactions
                    await new Promise(resolve => setTimeout(resolve, 2000));
                }
            }
        }
        
        // Sweep native currency last
        if (ENABLE_NATIVE_SWEEP === 'true') {
            const success = await this.sweepNativeToken(chainName);
            if (success) transfersMade++;
        }
        
        if (transfersMade > 0) {
            console.log(`🎉 ${config.name}: Made ${transfersMade} successful transfer(s)`);
        }
        
        return transfersMade;
    }
    
    async monitorChain(chainName) {
        const provider = this.providers.get(chainName);
        const config = getChainConfig(chainName);
        
        console.log(`👀 Starting monitoring for ${config.name}...`);
        
        provider.on("block", async (blockNumber) => {
            if (!this.isRunning) return;
            
            console.log(`🔍 ${config.name} - Block ${blockNumber}`);
            
            try {
                await this.sweepChain(chainName);
            } catch (error) {
                console.error(`❌ ${config.name}: Block processing error:`, error.message);
                this.stats.errors++;
            }
        });
        
        provider.on("error", (error) => {
            console.error(`🚨 ${config.name}: Provider error:`, error.message);
            this.stats.errors++;
            
            // Attempt to reconnect
            setTimeout(() => {
                console.log(`🔄 ${config.name}: Attempting to reconnect...`);
                this.reconnectChain(chainName);
            }, 10000);
        });
    }
    
    async reconnectChain(chainName) {
        const config = getChainConfig(chainName);
        
        try {
            // Remove old listeners
            const oldProvider = this.providers.get(chainName);
            if (oldProvider) {
                oldProvider.removeAllListeners();
            }
            
            // Try to create new connection
            let newProvider = null;
            for (const rpcUrl of config.rpcUrls) {
                try {
                    const testProvider = new ethers.providers.JsonRpcProvider({
                        url: rpcUrl,
                        timeout: 10000
                    });
                    
                    await testProvider.getBlockNumber();
                    newProvider = testProvider;
                    break;
                } catch (error) {
                    continue;
                }
            }
            
            if (newProvider) {
                const newWallet = new ethers.Wallet(PRIVATE_KEY, newProvider);
                this.providers.set(chainName, newProvider);
                this.wallets.set(chainName, newWallet);
                
                // Restart monitoring
                await this.monitorChain(chainName);
                console.log(`✅ ${config.name}: Reconnected successfully`);
            } else {
                console.error(`❌ ${config.name}: Failed to reconnect`);
            }
        } catch (error) {
            console.error(`❌ ${config.name}: Reconnection failed:`, error.message);
        }
    }
    
    async start() {
        if (this.isRunning) {
            console.log('⚠️ Bot is already running');
            return;
        }
        
        if (this.activeChains.length === 0) {
            console.error('❌ No active chains to monitor');
            return;
        }
        
        this.isRunning = true;
        
        console.log('🤖 Starting Multi-Chain EVM Sweeper Bot...');
        console.log('=====================================');
        console.log(`📍 Receiver address: ${ADDRESS_RECEIVER}`);
        console.log(`🔗 Active chains: ${this.activeChains.length}`);
        console.log(`💰 Tokens monitored: ${this.tokensToMonitor.join(', ')}`);
        console.log(`⛽ Gas limit: ${GAS_LIMIT}`);
        console.log(`🔄 Block confirmations: ${BLOCK_CONFIRMATIONS}`);
        console.log('=====================================');
        
        // Log wallet addresses for each chain
        for (const chainName of this.activeChains) {
            const wallet = this.wallets.get(chainName);
            const config = getChainConfig(chainName);
            console.log(`${config.name}: ${wallet.address}`);
        }
        console.log('=====================================');
        
        // Start monitoring all active chains
        const monitoringPromises = this.activeChains.map(chainName => this.monitorChain(chainName));
        await Promise.all(monitoringPromises);
        
        // Start stats reporting
        this.startStatsReporting();
        
        console.log('✅ Multi-chain monitoring started successfully!');
    }
    
    async stop() {
        console.log('⏹️ Stopping Multi-Chain Sweeper...');
        this.isRunning = false;
        
        // Clean up all providers
        for (const [chainName, provider] of this.providers) {
            try {
                provider.removeAllListeners();
                console.log(`🔌 ${chainName}: Disconnected`);
            } catch (error) {
                console.warn(`⚠️ ${chainName}: Cleanup error:`, error.message);
            }
        }
        
        this.printFinalStats();
        console.log('✅ Multi-chain sweeper stopped');
    }
    
    startStatsReporting() {
        // Report stats every 10 minutes
        setInterval(() => {
            if (this.isRunning) {
                this.printStats();
            }
        }, 10 * 60 * 1000);
    }
    
    printStats() {
        console.log('\n📊 === SWEEPER STATISTICS ===');
        console.log(`🎯 Total successful sweeps: ${this.stats.totalSwepts}`);
        console.log(`❌ Total errors: ${this.stats.errors}`);
        console.log('\n📈 Per-chain breakdown:');
        
        for (const [chainName, stats] of Object.entries(this.stats.sweepsByChain)) {
            const config = getChainConfig(chainName);
            const total = stats.native + stats.tokens;
            console.log(`  ${config.name}: ${total} sweeps (${stats.native} native, ${stats.tokens} tokens, ${stats.errors} errors)`);
        }
        console.log('=============================\n');
    }
    
    printFinalStats() {
        console.log('\n🏁 === FINAL STATISTICS ===');
        this.printStats();
    }
    
    async performManualSweep(chainName = null) {
        console.log('🔧 Performing manual sweep...');
        
        const chainsToSweep = chainName ? [chainName] : this.activeChains;
        let totalTransfers = 0;
        
        for (const chain of chainsToSweep) {
            if (this.activeChains.includes(chain)) {
                console.log(`🔄 Manual sweep: ${getChainConfig(chain).name}`);
                const transfers = await this.sweepChain(chain);
                totalTransfers += transfers;
                
                if (transfers > 0) {
                    await new Promise(resolve => setTimeout(resolve, 3000));
                }
            }
        }
        
        console.log(`✅ Manual sweep completed: ${totalTransfers} transfers made`);
        return totalTransfers;
    }
    
    async checkBalances() {
        console.log('💰 === CURRENT BALANCES ===');
        
        for (const chainName of this.activeChains) {
            const wallet = this.wallets.get(chainName);
            const provider = this.providers.get(chainName);
            const config = getChainConfig(chainName);
            
            try {
                console.log(`\n🔗 ${config.name}:`);
                
                // Check native balance
                const nativeBalance = await provider.getBalance(wallet.address);
                const nativeFormatted = ethers.utils.formatEther(nativeBalance);
                console.log(`  ${config.nativeCurrency}: ${nativeFormatted}`);
                
                // Check token balances
                for (const tokenSymbol of this.tokensToMonitor) {
                    const tokenInfo = config.tokens[tokenSymbol];
                    if (tokenInfo) {
                        try {
                            const tokenContract = new ethers.Contract(tokenInfo.address, ERC20_ABI, provider);
                            const tokenBalance = await tokenContract.balanceOf(wallet.address);
                            const tokenFormatted = ethers.utils.formatUnits(tokenBalance, tokenInfo.decimals);
                            
                            if (!tokenBalance.eq(0)) {
                                console.log(`  ${tokenSymbol}: ${tokenFormatted}`);
                            }
                        } catch (error) {
                            console.log(`  ${tokenSymbol}: Error reading balance`);
                        }
                    }
                }
            } catch (error) {
                console.error(`❌ ${config.name}: Failed to check balances:`, error.message);
            }
        }
        console.log('===========================\n');
    }
    
    // Health check for all chains
    async healthCheck() {
        console.log('🏥 === HEALTH CHECK ===');
        
        for (const chainName of this.activeChains) {
            const provider = this.providers.get(chainName);
            const config = getChainConfig(chainName);
            
            try {
                const blockNumber = await provider.getBlockNumber();
                const gasPrice = await provider.getGasPrice();
                const network = await provider.getNetwork();
                
                console.log(`✅ ${config.name}:`);
                console.log(`  Block: ${blockNumber}`);
                console.log(`  Gas Price: ${ethers.utils.formatUnits(gasPrice, 'gwei')} Gwei`);
                console.log(`  Chain ID: ${network.chainId}`);
            } catch (error) {
                console.error(`❌ ${config.name}: Health check failed:`, error.message);
            }
        }
        console.log('=====================\n');
    }
}

// Main execution
async function main() {
    const sweeper = new MultiChainSweeper();
    
    // Graceful shutdown handlers
    process.on('SIGINT', async () => {
        console.log('\n🛑 Received SIGINT, shutting down gracefully...');
        await sweeper.stop();
        process.exit(0);
    });
    
    process.on('SIGTERM', async () => {
        console.log('\n🛑 Received SIGTERM, shutting down gracefully...');
        await sweeper.stop();
        process.exit(0);
    });
    
    process.on('uncaughtException', async (error) => {
        console.error('💥 Uncaught Exception:', error);
        await sweeper.stop();
        process.exit(1);
    });
    
    process.on('unhandledRejection', async (reason, promise) => {
        console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
        await sweeper.stop();
        process.exit(1);
    });
    
    // CLI commands
    const args = process.argv.slice(2);
    
    if (args.includes('--check-balances')) {
        await sweeper.checkBalances();
        return;
    }
    
    if (args.includes('--health-check')) {
        await sweeper.healthCheck();
        return;
    }
    
    if (args.includes('--manual-sweep')) {
        const chainArg = args.find(arg => arg.startsWith('--chain='));
        const chainName = chainArg ? chainArg.split('=')[1] : null;
        await sweeper.performManualSweep(chainName);
        return;
    }
    
    if (args.includes('--help')) {
        console.log(`
🤖 Multi-Chain EVM Sweeper Bot (ES Module)

Usage:
  node sweeper.js                    # Start monitoring all chains
  node sweeper.js --check-balances   # Check current balances
  node sweeper.js --health-check     # Check chain connectivity
  node sweeper.js --manual-sweep     # Perform manual sweep on all chains
  node sweeper.js --manual-sweep --chain=ethereum  # Manual sweep specific chain
  node sweeper.js --help             # Show this help

Environment Variables:
  ADDRESS_RECEIVER                   # Destination wallet address
  PRIVATE_KEY                        # Source wallet private key
  CHAINS_TO_MONITOR                  # Comma-separated chain names
  TOKENS_TO_MONITOR                  # Comma-separated token symbols
  GAS_LIMIT                          # Gas limit per transaction
  ENABLE_NATIVE_SWEEP                # Enable native currency sweeping
  MIN_BALANCE_THRESHOLD              # Minimum balance to sweep
  BLOCK_CONFIRMATIONS               # Block confirmations to wait

Supported Chains:
  ethereum, bsc, polygon, arbitrum, optimism, avalanche, fantom, base, gnosis
        `);
        return;
    }
    
    // Start the bot
    try {
        await sweeper.start();
        
        // Keep the process running
        await new Promise(() => {});
    } catch (error) {
        console.error('❌ Failed to start sweeper:', error.message);
        process.exit(1);
    }
}

// Export for use as module
export { MultiChainSweeper };

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
    main().catch(console.error);
}