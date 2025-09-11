# First Contract

[![Solidity](https://img.shields.io/badge/Solidity-^0.8.0-blue.svg)](https://soliditylang.org/)

A simple and elegant Solidity smart contract that demonstrates basic arithmetic operations on the Ethereum blockchain.

## Description

This project contains a minimal smart contract written in Solidity that provides a pure function to add two unsigned integers. It's designed as an educational example and starting point for more complex smart contract development.

## Features

- **Simple Addition**: Pure function that adds two `uint256` values
- **Gas Efficient**: Optimized for minimal gas consumption
- **Tested**: Compatible with Solidity ^0.8.0

## Installation

### Prerequisites

- [Node.js](https://nodejs.org/) (v14 or higher)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- [Hardhat](https://hardhat.org/) or your preferred Ethereum development environment

### Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/tbarron-xyz/first-contract.git
   cd first-contract
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Compile the contract:
   ```bash
   npx hardhat compile
   ```

   **Note:** If you are not running an even-numbered Node.js version, you may need to run `nvm exec 22.10.0 npx hardhat compile` instead.

## Usage

### Deploying the Contract

1. Create a deployment script or use Hardhat's console:
   ```javascript
   const AddContract = await ethers.getContractFactory("AddContract");
   const addContract = await AddContract.deploy();
   await addContract.deployed();
   console.log("AddContract deployed to:", addContract.address);
   ```

2. Call the add function:
   ```javascript
   const result = await addContract.add(5, 3);
   console.log("Result:", result.toString()); // Output: 8
   ```

### Testing

Run the test suite:
```bash
npx hardhat test
```

## Contract Details

- **Contract Name**: AddContract
- **Solidity Version**: ^0.8.0
- **Network**: Compatible with Ethereum and EVM-compatible chains

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## Contact

- **Author**: tbarron-xyz
- **GitHub**: [https://github.com/tbarron-xyz/first-contract](https://github.com/tbarron-xyz/first-contract)

---

*Built with ❤️ for the Ethereum community*
