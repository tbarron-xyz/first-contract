// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

contract TransferContract {
    address public walletB;
    uint256 public nonce;

    event TransferExecuted(address indexed from, address indexed to, uint256 amount, uint256 nonce);

    constructor(address _walletB) {
        walletB = _walletB;
    }

    function getMessageHash(uint256 amount, address to, uint256 _nonce) public pure returns (bytes32) {
        return keccak256(abi.encodePacked(amount, to, _nonce));
    }

    function getEthSignedMessageHash(bytes32 _messageHash) public pure returns (bytes32) {
        return keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", _messageHash));
    }

    function verify(address signer, uint256 amount, address to, uint256 _nonce, bytes memory signature) public pure returns (bool) {
        bytes32 messageHash = getMessageHash(amount, to, _nonce);
        bytes32 ethSignedMessageHash = getEthSignedMessageHash(messageHash);

        return recoverSigner(ethSignedMessageHash, signature) == signer;
    }

    function recoverSigner(bytes32 _ethSignedMessageHash, bytes memory _signature) public pure returns (address) {
        (bytes32 r, bytes32 s, uint8 v) = splitSignature(_signature);
        return ecrecover(_ethSignedMessageHash, v, r, s);
    }

    function splitSignature(bytes memory sig) public pure returns (bytes32 r, bytes32 s, uint8 v) {
        require(sig.length == 65, "invalid signature length");

        assembly {
            r := mload(add(sig, 32))
            s := mload(add(sig, 64))
            v := byte(0, mload(add(sig, 96)))
        }
    }

    function transferWithSignature(uint256 amount, address to, uint256 _nonce, bytes memory signature) public {
        require(amount == 0.001 ether, "Amount must be 0.001 ETH");
        require(to == walletB, "Recipient must be wallet B");
        require(_nonce == nonce, "Invalid nonce");

        bytes32 messageHash = getMessageHash(amount, to, _nonce);
        address signer = recoverSigner(getEthSignedMessageHash(messageHash), signature);
        require(signer == msg.sender, "Invalid signature");

        nonce++;

        payable(to).transfer(amount);
        emit TransferExecuted(msg.sender, to, amount, _nonce);
    }

    receive() external payable {}
}
