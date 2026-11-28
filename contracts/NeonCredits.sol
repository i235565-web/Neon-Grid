// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract NeonCredits is ERC20, ERC20Burnable, Ownable {
    uint256 public constant FAUCET_AMOUNT = 100 ether;
    uint256 public constant COOLDOWN = 1 hours;

    mapping(address => uint256) public lastClaim;

    event Claimed(address indexed user, uint256 amount);

    constructor() ERC20("Neon Credits", "NEON") Ownable(msg.sender) {
        _mint(msg.sender, 1_000_000 ether);
    }

    function claim() external {
        require(block.timestamp >= nextClaimTime(msg.sender), "Cooldown active");
        lastClaim[msg.sender] = block.timestamp;
        _mint(msg.sender, FAUCET_AMOUNT);
        emit Claimed(msg.sender, FAUCET_AMOUNT);
    }

    function nextClaimTime(address user) public view returns (uint256) {
        if (lastClaim[user] == 0) return 0;
        return lastClaim[user] + COOLDOWN;
    }

    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }
}
