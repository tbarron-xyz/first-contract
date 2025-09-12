// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract WithdrawContract {
    address public owner;
    address public target;
    uint256 public balance;

    constructor(address _target) payable {
        require(msg.value == 0.001 ether, "Must send exactly 0.001 ETH");
        owner = msg.sender;
        target = _target;
        balance = msg.value;
    }

    function withdraw() external {
        require(msg.sender == target, "Only target can withdraw");
        require(balance > 0, "No funds to withdraw");
        payable(target).transfer(balance);
        balance = 0;
    }
}
