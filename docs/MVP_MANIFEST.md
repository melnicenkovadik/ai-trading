# MVP Manifest

## Purpose
This document anchors the MVP scope for the non-custodial AI trading platform.

## Core Principles
- User funds stay inside `UserVault` at all times.
- Only the owner can withdraw funds.
- Trades are executed only through allowlisted DEX routers.
- Backend can trigger trades but cannot transfer funds to arbitrary addresses.

## Supported Network (MVP)
- Base (chainId 8453)

## MVP Flow
1. User connects a wallet and creates a vault via `VaultFactory`.
2. User deposits tokens directly into `UserVault`.
3. User configures and starts a strategy via the backend.
4. Backend generates a trade signal and executes a swap via allowlisted routers.
5. Frontend shows status, balances, and recent trades.

## Non-Goals (MVP)
- Custodial wallets
- Admin-only withdrawals
- Advanced ML models (start with rule-based strategies)

## Security Notes
- Use `SafeERC20` and `ReentrancyGuard` in contracts.
- Enforce allowlists for routers and tokens.
- Keep secrets in environment variables, never in the repo.
