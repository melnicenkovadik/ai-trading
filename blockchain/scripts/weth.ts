import { ethers } from 'hardhat';

type Action = 'wrap' | 'unwrap';

const WETH_ADDRESS = process.env.NEXT_PUBLIC_WETH_ADDRESS ?? '';
const AMOUNT_ETH = process.env.WETH_AMOUNT ?? '0.01';
const ACTION = (process.env.WETH_ACTION ?? 'wrap') as Action;

async function main() {
  if (!WETH_ADDRESS) {
    throw new Error('Missing NEXT_PUBLIC_WETH_ADDRESS in .env');
  }

  const [signer] = await ethers.getSigners();
  const weth = new ethers.Contract(
    WETH_ADDRESS,
    ['function deposit() payable', 'function withdraw(uint256)'],
    signer,
  );

  const value = ethers.parseEther(AMOUNT_ETH);

  if (ACTION === 'wrap') {
    const tx = await weth.deposit({ value });
    await tx.wait();
    console.log(`Wrapped ${AMOUNT_ETH} ETH`);
    return;
  }

  if (ACTION === 'unwrap') {
    const tx = await weth.withdraw(value);
    await tx.wait();
    console.log(`Unwrapped ${AMOUNT_ETH} WETH`);
    return;
  }

  throw new Error('Unsupported WETH_ACTION. Use wrap or unwrap.');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
