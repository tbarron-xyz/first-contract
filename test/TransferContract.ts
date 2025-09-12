import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { network } from "hardhat";

describe("TransferContract", async function () {
  const { viem } = await network.connect();
  const publicClient = await viem.getPublicClient();

  it("Should set the correct wallet B", async function () {
    const [walletB] = await viem.getWalletClients();
    const transferContract = await viem.deployContract("TransferContract", [walletB.account.address]);

    assert.equal((await transferContract.read.walletB()).toLowerCase(), walletB.account.address.toLowerCase());
  });

  it("Should start with nonce 0", async function () {
    const [walletB] = await viem.getWalletClients();
    const transferContract = await viem.deployContract("TransferContract", [walletB.account.address]);

    assert.equal(await transferContract.read.nonce(), 0n);
  });

  it("Should transfer 0.001 ETH with valid signature", async function () {
    const [walletA, walletB] = await viem.getWalletClients();
    const transferContract = await viem.deployContract("TransferContract", [walletB.account.address]);

    // Fund the contract with 1 ETH
    await walletA.sendTransaction({
      to: transferContract.address,
      value: 1000000000000000000n // 1 ETH in wei
    });

    const amount = 1000000000000000n; // 0.001 ETH in wei
    const nonce = 0n;

    // Get the message hash from the contract
    const messageHash = await transferContract.read.getMessageHash([amount, walletB.account.address, nonce]);

    // Sign the raw message hash (without Ethereum prefix since contract adds it)
    const signature = await walletA.signMessage({ message: { raw: messageHash } }) as `0x${string}`;

    // Get initial balance
    const initialBalance = await publicClient.getBalance({ address: walletB.account.address });

    // Execute transfer
    await transferContract.write.transferWithSignature([amount, walletB.account.address, nonce, signature], {
      account: walletA.account
    });

    // Check final balance
    const finalBalance = await publicClient.getBalance({ address: walletB.account.address });
    assert.equal(finalBalance - initialBalance, amount);

    // Check nonce incremented
    assert.equal(await transferContract.read.nonce(), 1n);
  });

  it("Should reject transfer with wrong amount", async function () {
    const [walletA, walletB] = await viem.getWalletClients();
    const transferContract = await viem.deployContract("TransferContract", [walletB.account.address]);

    const wrongAmount = 2000000000000000n; // 0.002 ETH in wei
    const nonce = 0n;

    // Get the message hash from the contract
    const messageHash = await transferContract.read.getMessageHash([wrongAmount, walletB.account.address, nonce]);

    // Sign the raw message hash
    const signature = await walletA.signMessage({ message: { raw: messageHash } }) as `0x${string}`;

    // Attempt transfer should fail
    await assert.rejects(
      transferContract.write.transferWithSignature([wrongAmount, walletB.account.address, nonce, signature], {
        account: walletA.account
      }),
      /Amount must be 0.001 ETH/
    );
  });

  it("Should reject transfer to wrong recipient", async function () {
    const [walletA, walletB, otherAccount] = await viem.getWalletClients();
    const transferContract = await viem.deployContract("TransferContract", [walletB.account.address]);

    const amount = 1000000000000000n; // 0.001 ETH in wei
    const nonce = 0n;

    // Get the message hash from the contract
    const messageHash = await transferContract.read.getMessageHash([amount, otherAccount.account.address, nonce]);

    // Sign the raw message hash
    const signature = await walletA.signMessage({ message: { raw: messageHash } }) as `0x${string}`;

    // Attempt transfer should fail
    await assert.rejects(
      transferContract.write.transferWithSignature([amount, otherAccount.account.address, nonce, signature], {
        account: walletA.account
      }),
      /Recipient must be wallet B/
    );
  });

  it("Should reject transfer with invalid signature", async function () {
    const [walletA, walletB, otherAccount] = await viem.getWalletClients();
    const transferContract = await viem.deployContract("TransferContract", [walletB.account.address]);

    const amount = 1000000000000000n; // 0.001 ETH in wei
    const nonce = 0n;

    // Get the message hash from the contract
    const messageHash = await transferContract.read.getMessageHash([amount, walletB.account.address, nonce]);

    // Sign with wrong account
    const wrongSignature = await otherAccount.signMessage({ message: { raw: messageHash } }) as `0x${string}`;

    // Attempt transfer should fail
    await assert.rejects(
      transferContract.write.transferWithSignature([amount, walletB.account.address, nonce, wrongSignature], {
        account: walletA.account
      }),
      /Invalid signature/
    );
  });

  it("Should reject transfer with wrong nonce", async function () {
    const [walletA, walletB] = await viem.getWalletClients();
    const transferContract = await viem.deployContract("TransferContract", [walletB.account.address]);

    const amount = 1000000000000000n; // 0.001 ETH in wei
    const wrongNonce = 1n;

    // Get the message hash from the contract
    const messageHash = await transferContract.read.getMessageHash([amount, walletB.account.address, wrongNonce]);

    // Sign the raw message hash
    const signature = await walletA.signMessage({ message: { raw: messageHash } }) as `0x${string}`;

    // Attempt transfer should fail
    await assert.rejects(
      transferContract.write.transferWithSignature([amount, walletB.account.address, wrongNonce, signature], {
        account: walletA.account
      }),
      /Invalid nonce/
    );
  });
});
