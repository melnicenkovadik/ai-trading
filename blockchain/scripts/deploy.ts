import { ethers } from 'hardhat';

async function main() {
  const [deployer] = await ethers.getSigners();
  const deployerAddress = await deployer.getAddress();
  const balance = await deployer.provider.getBalance(deployerAddress);
  console.log('Deployer:', deployerAddress);
  console.log('Balance:', balance.toString());

  const VaultFactory = await ethers.getContractFactory('VaultFactory');
  const factory = await VaultFactory.deploy();
  await factory.waitForDeployment();

  console.log('VaultFactory:', await factory.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
