# Security

## Invariants
- User funds remain inside `UserVault`.
- Only the owner can withdraw.
- Trades are executed only via allowed DEX routers.
- Backend cannot transfer funds to arbitrary addresses.

## Contract Controls
- Allowlist DEX routers and tradable tokens.
- Use `SafeERC20` for token transfers.
- Use `ReentrancyGuard` on state-changing external calls.
- Emit events for deposits, withdrawals, and trades.

## Key Management
- Never commit private keys or secrets to the repository.
- Load secrets from environment variables at runtime.
- Use separate keys for trading vs. infrastructure.

## Backend Safety
- Validate inputs for every API endpoint.
- Enforce rate limits for strategy changes and trade triggers.
- Log decisions and trade results for auditability.
