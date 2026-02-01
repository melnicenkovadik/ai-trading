# Project Overview

## Goal
Build a non-custodial AI trading MVP for crypto assets.

## Core Invariants
- User funds stay inside UserVault.
- Only the owner can withdraw.
- Trades are executed only via allowed DEX aggregators.
- The backend can trade but cannot move funds to arbitrary addresses.
- All repository text must be English only.

## Supported Networks
- Arbitrum
- Polygon
- Base

## Non-Goals (MVP)
- Custodial wallets or custody of user funds
- Admin-only withdrawals
- Advanced ML models (start with rule-based strategies)
