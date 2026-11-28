# NEON GRID

Cyberpunk dApp on the Sepolia testnet. Claim and spend a custom token (NEON) to recruit on-chain NFT "Operatives".

MG3012 Blockchain Technology for Business, Final Project (Fall 2026), Dr. Usama Arshad.

## Team
- Fahad Abdullah (23I-5565)
- Okasha Saeed (2223I-5556)

## Theme
A neon-soaked cyberpunk city. NEON Credits are the currency of the grid. Spend them to recruit Operatives, collectible access passes in three tiers.

## Tokens and Contracts
| Contract | Standard | Purpose |
|---|---|---|
| `NeonCredits.sol` | ERC-20 ("Neon Credits", NEON) | Currency. 1,000,000 minted to deployer. Hourly faucet. Burnable. |
| `NeonOperative.sol` | ERC-721 Enumerable ("Neon Operative", OPS) | Operative NFTs bought with NEON. Metadata and SVG art fully on-chain. |

Core functions:
- `claim()`: claim 100 NEON, 1 hour cooldown
- `nextClaimTime(address)`: when a user can claim again
- `mint(address,uint256)`: owner-only token mint
- `price(tier)`: 50 / 150 / 300 NEON for Runner / Hacker / Overlord
- `mint(tier)`: pay NEON, receive an Operative NFT
- `tokenURI(id)`: on-chain JSON and SVG

Also inherited from OpenZeppelin: `transfer`, `approve`, `burn`, `tokenOfOwnerByIndex`.

## Features
- Connect Wallet (MetaMask) with automatic Sepolia switch
- Live NEON balance
- Faucet with countdown timer
- NEON token transfer
- NFT minting (approve, then mint) and a gallery of owned NFTs
- Animated cyberpunk UI: matrix rain, glitch title, scanlines, neon glow, responsive layout

## Tools
Solidity 0.8.24, OpenZeppelin 5, Hardhat, ethers.js v6, HTML/CSS/JS, MetaMask, Sepolia.

## Run Locally
```
npm install
npx hardhat test
```

## Deploy to Sepolia
1. Copy `.env.example` to `.env`, set `SEPOLIA_RPC_URL` and `PRIVATE_KEY` (a test wallet only).
2. Fund the wallet with Sepolia ETH from a faucet.
3. `npm run deploy:sepolia`. This prints both addresses and writes them to `frontend/config.js`.
4. `npm run serve`, then open http://localhost:5500.

## Deployed Addresses (Sepolia)
- NeonCredits: `PASTE_ADDRESS`
- NeonOperative: `PASTE_ADDRESS`

## Links
- GitHub: `PASTE_REPO_LINK`
- Demo video / screenshots: see `screenshots/`
