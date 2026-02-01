// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./UserVault.sol";

contract VaultFactory {
    event VaultCreated(address indexed owner, address indexed vault, address indexed trader);

    mapping(address => address[]) private vaultsByOwner;
    address[] private allVaults;

    function createVault(
        address trader,
        address[] calldata routers,
        address[] calldata tokens
    ) external returns (address vaultAddress) {
        UserVault vault = new UserVault(msg.sender, trader, routers, tokens);
        vaultAddress = address(vault);
        vaultsByOwner[msg.sender].push(vaultAddress);
        allVaults.push(vaultAddress);
        emit VaultCreated(msg.sender, vaultAddress, trader);
    }

    function getVaultsByOwner(address owner) external view returns (address[] memory) {
        return vaultsByOwner[owner];
    }

    function getAllVaults() external view returns (address[] memory) {
        return allVaults;
    }
}
