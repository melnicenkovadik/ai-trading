# ADR-0001: Base Network And 1inch Aggregator

## Status
Accepted

## Context
The MVP needs a single target network and a DEX aggregator to execute swaps. The platform must support a non-custodial flow with an allowlisted router.

## Decision
Use Base (chainId 8453) as the initial network and 1inch as the DEX aggregator. Router addresses will be allowlisted in `UserVault` and configured through deployment parameters.

## Consequences
- The backend and frontend will default to Base-specific RPC and chainId settings.
- DEX integration will rely on 1inch APIs and router addresses for Base.
- Multi-chain support is deferred to a later phase.
