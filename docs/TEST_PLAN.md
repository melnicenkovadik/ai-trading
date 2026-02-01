# Test Plan

## Smart Contracts
- Deposit and withdraw flows
- Trade execution via allowed router
- Reverts for unauthorized access
- Allowlist enforcement for routers and tokens
- Reentrancy and edge cases

## Backend
- Unit tests for strategy logic and signal evaluation
- Integration tests for REST endpoints
- Mocked DEX API responses and error handling
- Scheduling and execution pipeline behavior

## Frontend
- Component tests for wallet connect and forms
- Strategy configuration UI tests
- End-to-end test for the main user flow

## Regression
- Add a targeted test for every production bug fix
