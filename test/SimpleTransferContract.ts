import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { network } from "hardhat";

describe("SimpleTransferContract", async function () {
  const { viem } = await network.connect();
  const publicClient = await viem.getPublicClient();

  it("Should set the correct wallet B", async function () {
    const [walletB] = await viem.getWalletClients();
    const simpleTransferContract = await viem.deployContract("SimpleTransferContract", [walletB.account.address]);

    assert.equal((await simpleTransferContract.read.walletB() as string).toLowerCase(), walletB.account.address.toLowerCase());
  });

  it("Should transfer 0.001 ETH to wallet B", async function () {
    const [walletA, walletB] = await viem.getWalletClients();
    const simpleTransferContract = await viem.deployContract("SimpleTransferContract", [walletB.account.address]);

    const amount = 1000000000000000n; // 0.001 ETH in wei

    // Get initial balance
    const initialBalance = await publicClient.getBalance({ address: walletB.account.address });

    // Execute transfer
    await simpleTransferContract.write.transferToB([amount], {
      account: walletA.account,
      value: amount
    });

    // Check final balance
    const finalBalance = await publicClient.getBalance({ address: walletB.account.address });
    assert.equal(finalBalance - initialBalance, amount);
  });

  it("Should reject transfer with wrong amount", async function () {
    const [walletA, walletB] = await viem.getWalletClients();
    const simpleTransferContract = await viem.deployContract("SimpleTransferContract", [walletB.account.address]);

    const wrongAmount = 2000000000000000n; // 0.002 ETH in wei

    // Attempt transfer should fail
    await assert.rejects(
      simpleTransferContract.write.transferToB([wrongAmount], {
        account: walletA.account,
        value: wrongAmount
      }),
      /Amount must be 0.001 ETH/
    );
  });

  it("Should reject transfer with wrong amount sent", async function () {
    const [walletA, walletB] = await viem.getWalletClients();
    const simpleTransferContract = await viem.deployContract("SimpleTransferContract", [walletB.account.address]);

    const amount = 1000000000000000n; // 0.001 ETH in wei
    const wrongAmount = 2000000000000000n; // 0.002 ETH in wei

    // Attempt transfer should fail
    await assert.rejects(
      simpleTransferContract.write.transferToB([amount], {
        account: walletA.account,
        value: wrongAmount
      }),
      /Must send exactly 0.001 ETH/
    );
  });
});
