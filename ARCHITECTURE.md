# Architecture

## Components
- **Frontend (Next.js)**: wallet connect, strategy UI, and status views.
- **Backend (NestJS)**: strategy orchestration, AI engine, and trade execution.
- **Blockchain (Solidity)**: `VaultFactory` and `UserVault` contracts.
- **DEX Layer**: aggregator integration (e.g., 1inch) for swaps.

## Data Flow
1. User connects a wallet in the frontend.
2. Vault creation is executed on-chain via `VaultFactory`.
3. Deposits and withdrawals are executed directly on-chain by the owner.
4. Strategy configuration and control are sent to the backend via REST.
5. AI engine generates signals and executes trades via `UserVault.executeTrade`.
6. Trade events are indexed by the backend and shown in the frontend.

## Monorepo Layout
- `frontend/` Next.js app and UI components
- `backend/` NestJS API and AI engine
- `blockchain/` Solidity contracts, scripts, and tests
- `docs/` Architecture notes and decision records
