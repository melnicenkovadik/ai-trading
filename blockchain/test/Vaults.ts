import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import { expect } from "chai";
import { ethers } from "hardhat";

describe("Vaults", function () {
  async function deployFixture() {
    const [owner, trader, other, recipient] = await ethers.getSigners();
    const MockERC20 = await ethers.getContractFactory("MockERC20");
    const tokenIn = await MockERC20.deploy(
      "TokenIn",
      "TIN",
      ethers.parseUnits("100000", 18)
    );
    const tokenOut = await MockERC20.deploy(
      "TokenOut",
      "TOUT",
      ethers.parseUnits("100000", 18)
    );

    const MockRouter = await ethers.getContractFactory("MockRouter");
    const router = await MockRouter.deploy();

    await tokenOut.transfer(await router.getAddress(), ethers.parseUnits("1000", 18));

    const VaultFactory = await ethers.getContractFactory("VaultFactory");
    const factory = await VaultFactory.deploy();

    const routers = [await router.getAddress()];
    const tokens = [await tokenIn.getAddress(), await tokenOut.getAddress()];
    await factory.connect(owner).createVault(await trader.getAddress(), routers, tokens);
    const vaultAddress = (await factory.getVaultsByOwner(owner.address))[0];
    const vault = await ethers.getContractAt("UserVault", vaultAddress);

    return {
      owner,
      trader,
      other,
      recipient,
      tokenIn,
      tokenOut,
      router,
      factory,
      vault,
      vaultAddress
    };
  }

  it("creates a vault and registers it by owner", async function () {
    const { owner, factory, vaultAddress } = await loadFixture(deployFixture);
    const vaults = await factory.getVaultsByOwner(owner.address);
    expect(vaults).to.have.lengthOf(1);
    expect(vaults[0]).to.equal(vaultAddress);
  });

  it("allows owner deposit and withdraw", async function () {
    const { owner, recipient, tokenIn, vault, vaultAddress } = await loadFixture(deployFixture);
    const amount = ethers.parseUnits("100", 18);

    await tokenIn.connect(owner).approve(vaultAddress, amount);
    await expect(vault.connect(owner).deposit(await tokenIn.getAddress(), amount))
      .to.emit(vault, "Deposited")
      .withArgs(await tokenIn.getAddress(), amount);

    await expect(
      vault.connect(owner).withdraw(await tokenIn.getAddress(), amount, recipient.address)
    )
      .to.emit(vault, "Withdrawn")
      .withArgs(await tokenIn.getAddress(), amount, recipient.address);
  });

  it("blocks non-owner deposit and withdraw", async function () {
    const { other, tokenIn, vault } = await loadFixture(deployFixture);
    const amount = ethers.parseUnits("1", 18);

    await expect(
      vault.connect(other).deposit(await tokenIn.getAddress(), amount)
    ).to.be.revertedWithCustomError(vault, "NotOwner");

    await expect(
      vault.connect(other).withdraw(await tokenIn.getAddress(), amount, other.address)
    ).to.be.revertedWithCustomError(vault, "NotOwner");
  });

  it("rejects non-allowlisted tokens", async function () {
    const { owner, vault } = await loadFixture(deployFixture);
    const MockERC20 = await ethers.getContractFactory("MockERC20");
    const extraToken = await MockERC20.deploy(
      "ExtraToken",
      "EXT",
      ethers.parseUnits("1000", 18)
    );

    await expect(
      vault.connect(owner).deposit(await extraToken.getAddress(), ethers.parseUnits("1", 18))
    ).to.be.revertedWithCustomError(vault, "TokenNotAllowed");
  });

  it("executes a trade via allowlisted router", async function () {
    const { owner, trader, tokenIn, tokenOut, router, vault, vaultAddress } =
      await loadFixture(deployFixture);
    const amountIn = ethers.parseUnits("10", 18);
    const amountOut = ethers.parseUnits("5", 18);

    await tokenIn.connect(owner).approve(vaultAddress, amountIn);
    await vault.connect(owner).deposit(await tokenIn.getAddress(), amountIn);

    const data = router.interface.encodeFunctionData("swap", [
      await tokenIn.getAddress(),
      await tokenOut.getAddress(),
      amountIn,
      amountOut,
      vaultAddress
    ]);

    await expect(
      vault
        .connect(trader)
        .executeTrade(
          await router.getAddress(),
          await tokenIn.getAddress(),
          await tokenOut.getAddress(),
          amountIn,
          amountOut,
          data
        )
    )
      .to.emit(vault, "TradeExecuted")
      .withArgs(
        await router.getAddress(),
        await tokenIn.getAddress(),
        await tokenOut.getAddress(),
        amountIn,
        amountOut
      );
  });

  it("blocks non-allowlisted router", async function () {
    const { owner, trader, tokenIn, tokenOut, vault, vaultAddress } =
      await loadFixture(deployFixture);
    const MockRouter = await ethers.getContractFactory("MockRouter");
    const otherRouter = await MockRouter.deploy();

    const amountIn = ethers.parseUnits("10", 18);
    await tokenIn.connect(owner).approve(vaultAddress, amountIn);
    await vault.connect(owner).deposit(await tokenIn.getAddress(), amountIn);

    const data = otherRouter.interface.encodeFunctionData("swap", [
      await tokenIn.getAddress(),
      await tokenOut.getAddress(),
      amountIn,
      ethers.parseUnits("1", 18),
      vaultAddress
    ]);

    await expect(
      vault
        .connect(trader)
        .executeTrade(
          await otherRouter.getAddress(),
          await tokenIn.getAddress(),
          await tokenOut.getAddress(),
          amountIn,
          0,
          data
        )
    ).to.be.revertedWithCustomError(vault, "RouterNotAllowed");
  });

  it("blocks trader when trading is paused", async function () {
    const { owner, trader, tokenIn, tokenOut, router, vault, vaultAddress } =
      await loadFixture(deployFixture);
    const amountIn = ethers.parseUnits("10", 18);
    const amountOut = ethers.parseUnits("5", 18);

    await tokenIn.connect(owner).approve(vaultAddress, amountIn);
    await vault.connect(owner).deposit(await tokenIn.getAddress(), amountIn);

    await vault.connect(owner).setTradingActive(false);

    const data = router.interface.encodeFunctionData("swap", [
      await tokenIn.getAddress(),
      await tokenOut.getAddress(),
      amountIn,
      amountOut,
      vaultAddress
    ]);

    await expect(
      vault
        .connect(trader)
        .executeTrade(
          await router.getAddress(),
          await tokenIn.getAddress(),
          await tokenOut.getAddress(),
          amountIn,
          amountOut,
          data
        )
    ).to.be.revertedWithCustomError(vault, "TradingPaused");
  });
});
