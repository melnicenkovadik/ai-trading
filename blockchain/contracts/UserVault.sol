// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

contract UserVault is ReentrancyGuard {
    using SafeERC20 for IERC20;

    error InvalidAddress();
    error InvalidAmount();
    error NotOwner();
    error NotTrader();
    error RouterNotAllowed();
    error TokenNotAllowed();
    error TradingPaused();
    error TradeFailed();
    error SlippageExceeded();

    event Deposited(address indexed token, uint256 amount);
    event Withdrawn(address indexed token, uint256 amount, address indexed to);
    event TradeExecuted(
        address indexed router,
        address indexed tokenIn,
        address indexed tokenOut,
        uint256 amountIn,
        uint256 amountOut
    );
    event TraderUpdated(address indexed trader);
    event TradingStatusChanged(bool active);
    event AllowedRouterUpdated(address indexed router, bool allowed);
    event AllowedTokenUpdated(address indexed token, bool allowed);

    address public owner;
    address public trader;
    bool public tradingActive;

    mapping(address => bool) private allowedRouters;
    mapping(address => bool) private allowedTokens;

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    modifier onlyTraderOrOwner() {
        if (msg.sender != owner && msg.sender != trader) revert NotTrader();
        _;
    }

    constructor(
        address owner_,
        address trader_,
        address[] memory routers,
        address[] memory tokens
    ) {
        if (owner_ == address(0)) revert InvalidAddress();
        owner = owner_;
        trader = trader_;
        tradingActive = true;

        for (uint256 i = 0; i < routers.length; i += 1) {
            _setAllowedRouter(routers[i], true);
        }
        for (uint256 i = 0; i < tokens.length; i += 1) {
            _setAllowedToken(tokens[i], true);
        }
    }

    function isRouterAllowed(address router) external view returns (bool) {
        return allowedRouters[router];
    }

    function isTokenAllowed(address token) external view returns (bool) {
        return allowedTokens[token];
    }

    function setTrader(address trader_) external onlyOwner {
        if (trader_ == address(0)) revert InvalidAddress();
        trader = trader_;
        emit TraderUpdated(trader_);
    }

    function setTradingActive(bool active) external onlyOwner {
        tradingActive = active;
        emit TradingStatusChanged(active);
    }

    function setAllowedRouter(address router, bool allowed) external onlyOwner {
        _setAllowedRouter(router, allowed);
    }

    function setAllowedToken(address token, bool allowed) external onlyOwner {
        _setAllowedToken(token, allowed);
    }

    function deposit(address token, uint256 amount) external onlyOwner {
        _requireAllowedToken(token);
        if (amount == 0) revert InvalidAmount();
        IERC20(token).safeTransferFrom(msg.sender, address(this), amount);
        emit Deposited(token, amount);
    }

    function withdraw(address token, uint256 amount, address to) external onlyOwner nonReentrant {
        _requireAllowedToken(token);
        if (to == address(0)) revert InvalidAddress();
        if (amount == 0) revert InvalidAmount();
        IERC20(token).safeTransfer(to, amount);
        emit Withdrawn(token, amount, to);
    }

    function executeTrade(
        address router,
        address tokenIn,
        address tokenOut,
        uint256 amountIn,
        uint256 minAmountOut,
        bytes calldata data
    ) external onlyTraderOrOwner nonReentrant returns (uint256 amountOut) {
        if (!allowedRouters[router]) revert RouterNotAllowed();
        _requireAllowedToken(tokenIn);
        _requireAllowedToken(tokenOut);
        if (!tradingActive && msg.sender != owner) revert TradingPaused();
        if (amountIn == 0) revert InvalidAmount();

        uint256 balanceIn = IERC20(tokenIn).balanceOf(address(this));
        if (balanceIn < amountIn) revert InvalidAmount();

        _approveIfNeeded(tokenIn, router, amountIn);

        uint256 balanceOutBefore = IERC20(tokenOut).balanceOf(address(this));
        (bool success, ) = router.call(data);
        if (!success) revert TradeFailed();

        uint256 balanceOutAfter = IERC20(tokenOut).balanceOf(address(this));
        amountOut = balanceOutAfter - balanceOutBefore;
        if (amountOut < minAmountOut) revert SlippageExceeded();

        emit TradeExecuted(router, tokenIn, tokenOut, amountIn, amountOut);
    }

    function _setAllowedRouter(address router, bool allowed) internal {
        if (router == address(0)) revert InvalidAddress();
        allowedRouters[router] = allowed;
        emit AllowedRouterUpdated(router, allowed);
    }

    function _setAllowedToken(address token, bool allowed) internal {
        if (token == address(0)) revert InvalidAddress();
        allowedTokens[token] = allowed;
        emit AllowedTokenUpdated(token, allowed);
    }

    function _requireAllowedToken(address token) internal view {
        if (!allowedTokens[token]) revert TokenNotAllowed();
    }

    function _approveIfNeeded(address token, address spender, uint256 amount) internal {
        uint256 allowance = IERC20(token).allowance(address(this), spender);
        if (allowance >= amount) {
            return;
        }
        IERC20(token).safeIncreaseAllowance(spender, amount - allowance);
    }
}
