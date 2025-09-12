// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

contract SimpleTransferContract {
    address public walletB;

    event TransferExecuted(address indexed from, address indexed to, uint256 amount);

    constructor(address _walletB) {
        walletB = _walletB;
    }

    function transferToB(uint256 amount) public payable {
        require(amount == 0.001 ether, "Amount must be 0.001 ETH");
        require(msg.value == amount, "Must send exactly 0.001 ETH");

        payable(walletB).transfer(amount);

        emit TransferExecuted(msg.sender, walletB, amount);
    }

    receive() external payable {}
}
