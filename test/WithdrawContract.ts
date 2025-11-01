import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { network } from "hardhat";

describe("WithdrawContract", async function () {
  const { viem } = await network.connect();
  const publicClient = await viem.getPublicClient();

  it("Should deploy with correct target and balance", async function () {
    const [walletA, walletB] = await viem.getWalletClients();
    const amount = 1000000000000000n; // 0.001 ETH in wei

    const withdrawContract = await viem.deployContract("WithdrawContract", [walletB.account.address], {
      value: amount
    });

    assert.equal((await withdrawContract.read.target() as string).toLowerCase(), walletB.account.address.toLowerCase());
    assert.equal(await withdrawContract.read.balance(), amount);
  });

  it("Should allow target to withdraw", async function () {
    const [walletA, walletB] = await viem.getWalletClients();
    const amount = 1000000000000000n;

    const withdrawContract = await viem.deployContract("WithdrawContract", [walletB.account.address], {
      value: amount
    });

    const initialBalance = await publicClient.getBalance({ address: walletB.account.address });

    await withdrawContract.write.withdraw({
      account: walletB.account
    });

    const finalBalance = await publicClient.getBalance({ address: walletB.account.address });
    assert(finalBalance > initialBalance); // Balance should increase (minus gas)
    assert.equal(await withdrawContract.read.balance(), 0n);
  });

  it("Should reject withdraw by non-target", async function () {
    const [walletA, walletB] = await viem.getWalletClients();
    const amount = 1000000000000000n;

    const withdrawContract = await viem.deployContract("WithdrawContract", [walletB.account.address], {
      value: amount
    });

    await assert.rejects(
      withdrawContract.write.withdraw({
        account: walletA.account
      }),
      /Only target can withdraw/
    );
  });

  it("Should reject deployment with wrong amount", async function () {
    const [walletA, walletB] = await viem.getWalletClients();
    const wrongAmount = 2000000000000000n;

    await assert.rejects(
      viem.deployContract("WithdrawContract", [walletB.account.address], {
        value: wrongAmount
      }),
      /Must send exactly 0.001 ETH/
    );
  });

  it("Should prevent reentrancy attack", async function () {
    const [walletA, walletB] = await viem.getWalletClients();
    const amount = 1000000000000000n;

    // Deploy WithdrawContract with MaliciousWithdraw as target
    const maliciousContract = await viem.deployContract("MaliciousWithdraw", []);
    const withdrawContract = await viem.deployContract("WithdrawContract", [maliciousContract.address], {
      value: amount
    });

    // Set the withdraw contract address in malicious contract
    await maliciousContract.write.setWithdrawContract([withdrawContract.address]);

    // Attempt reentrant attack should fail due to transfer reverting on reentrancy
    await assert.rejects(
      maliciousContract.write.attack(),
      /Transfer failed/
    );

    // Balance should still be intact
    assert.equal(await withdrawContract.read.balance(), amount);
  });
});
