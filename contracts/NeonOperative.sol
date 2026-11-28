// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";
import "@openzeppelin/contracts/utils/Base64.sol";

contract NeonOperative is ERC721, ERC721Enumerable, Ownable {
    IERC20 public immutable neon;
    uint256 private _nextId = 1;

    mapping(uint256 => uint8) public tierOf;

    event OperativeMinted(address indexed owner, uint256 indexed tokenId, uint8 tier);

    constructor(address neonToken) ERC721("Neon Operative", "OPS") Ownable(msg.sender) {
        neon = IERC20(neonToken);
    }

    function price(uint8 tier) public pure returns (uint256) {
        if (tier == 0) return 50 ether;
        if (tier == 1) return 150 ether;
        if (tier == 2) return 300 ether;
        revert("Invalid tier");
    }

    function mint(uint8 tier) external returns (uint256 id) {
        uint256 cost = price(tier);
        require(neon.transferFrom(msg.sender, owner(), cost), "NEON payment failed");
        id = _nextId++;
        tierOf[id] = tier;
        _safeMint(msg.sender, id);
        emit OperativeMinted(msg.sender, id, tier);
    }

    function tokenURI(uint256 id) public view override returns (string memory) {
        _requireOwned(id);
        uint8 t = tierOf[id];
        string memory name = _name(t);
        string memory color = _color(t);
        string memory svg = string.concat(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">',
            '<rect width="300" height="300" fill="#05020f"/>',
            '<rect x="14" y="14" width="272" height="272" fill="none" stroke="', color, '" stroke-width="4"/>',
            '<circle cx="150" cy="100" r="42" fill="none" stroke="', color, '" stroke-width="3"/>',
            '<path d="M70 230 Q150 140 230 230" fill="none" stroke="', color, '" stroke-width="3"/>',
            '<text x="150" y="262" fill="', color, '" font-family="monospace" font-size="22" text-anchor="middle">',
            name, " #", Strings.toString(id), "</text></svg>"
        );
        string memory json = string.concat(
            '{"name":"Neon Operative #', Strings.toString(id),
            '","description":"Access pass to the Neon Grid.",',
            '"attributes":[{"trait_type":"Tier","value":"', name, '"}],',
            '"image":"data:image/svg+xml;base64,', Base64.encode(bytes(svg)), '"}'
        );
        return string.concat("data:application/json;base64,", Base64.encode(bytes(json)));
    }

    function _name(uint8 t) private pure returns (string memory) {
        if (t == 0) return "RUNNER";
        if (t == 1) return "HACKER";
        return "OVERLORD";
    }

    function _color(uint8 t) private pure returns (string memory) {
        if (t == 0) return "#00f0ff";
        if (t == 1) return "#ff2bd6";
        return "#f5ff00";
    }

    function _update(address to, uint256 tokenId, address auth)
        internal
        override(ERC721, ERC721Enumerable)
        returns (address)
    {
        return super._update(to, tokenId, auth);
    }

    function _increaseBalance(address account, uint128 value)
        internal
        override(ERC721, ERC721Enumerable)
    {
        super._increaseBalance(account, value);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721Enumerable)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
