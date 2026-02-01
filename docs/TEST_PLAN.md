# Test Plan

## Smart Contracts
- VaultFactory creates vaults and registers ownership
- UserVault deposit and withdraw flows (owner-only)
- Trade execution via allowlisted router
- Reverts for unauthorized access
- Allowlist enforcement for routers and tokens
- Trading paused behavior for trader calls
- Reentrancy and edge cases

## Backend
- Unit tests for strategy logic and signal evaluation
- Integration tests for REST endpoints (`/strategies`, `/vaults/:id/start`, `/vaults/:id/stop`, `/vaults/:id/status`)
- Mocked DEX API responses and error handling
- Execution flow: DEX call data -> vault trade

## Frontend
- Component tests for wallet connect and form validation
- Trading form: start/stop and status rendering
- End-to-end test for the main user flow

## Regression
- Add a targeted test for every production bug fix
