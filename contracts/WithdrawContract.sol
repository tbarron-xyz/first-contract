// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract WithdrawContract is ReentrancyGuard {
    address public owner;
    address public target;
    uint256 public balance;

    event Withdrawal(address indexed to, uint256 amount);

    constructor(address _target) payable {
        require(msg.value == 0.001 ether, "Must send exactly 0.001 ETH");
        owner = msg.sender;
        target = _target;
        balance = msg.value;
    }

    function withdraw() external nonReentrant {
        require(msg.sender == target, "Only target can withdraw");
        require(balance > 0, "No funds to withdraw");
        uint256 amount = balance;
        balance = 0;
        (bool success, ) = payable(target).call{value: amount}("");
        require(success, "Transfer failed");
        emit Withdrawal(target, amount);
    }
}
