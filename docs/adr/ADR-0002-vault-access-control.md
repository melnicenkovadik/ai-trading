# ADR-0002: UserVault Access Control

## Status
Accepted

## Context
The vault must preserve non-custodial guarantees while allowing automated trades. The backend should be able to execute trades but must not be able to withdraw funds or transfer to arbitrary addresses.

## Decision
- Only the owner can withdraw.
- A dedicated trader address can execute swaps through allowlisted routers.
- Allowlists for routers and tokens are enforced on-chain.

## Consequences
- The backend uses a trader key that can only call `executeTrade` on vaults that allow it.
- Even if the trader key is compromised, withdrawals remain blocked.
- Router and token allowlists must be managed by the owner.
