import { time, loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import { expect } from "chai";
import { ethers } from "hardhat";

describe("Lock", function () {
  async function deployFixture() {
    const oneYearInSeconds = 365 * 24 * 60 * 60;
    const unlockTime = (await time.latest()) + oneYearInSeconds;
    const lockedAmount = ethers.parseEther("1");

    const Lock = await ethers.getContractFactory("Lock");
    const lock = await Lock.deploy(unlockTime, { value: lockedAmount });

    return { lock, unlockTime, lockedAmount };
  }

  it("sets the correct unlock time", async function () {
    const { lock, unlockTime } = await loadFixture(deployFixture);
    expect(await lock.unlockTime()).to.equal(unlockTime);
  });

  it("reverts if withdrawal is too early", async function () {
    const { lock } = await loadFixture(deployFixture);
    await expect(lock.withdraw()).to.be.revertedWith("You can't withdraw yet");
  });

  it("allows withdrawal after unlock time", async function () {
    const { lock, unlockTime, lockedAmount } = await loadFixture(deployFixture);
    await time.increaseTo(unlockTime);
    await expect(lock.withdraw()).to.changeEtherBalances(
      [await lock.getAddress()],
      [-lockedAmount]
    );
  });
});
