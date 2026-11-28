const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("Neon Grid", function () {
  let owner, user, token, nft;

  beforeEach(async () => {
    [owner, user] = await ethers.getSigners();
    token = await ethers.deployContract("NeonCredits");
    nft = await ethers.deployContract("NeonOperative", [await token.getAddress()]);
  });

  it("mints initial supply to deployer", async () => {
    expect(await token.balanceOf(owner.address)).to.equal(ethers.parseEther("1000000"));
  });

  it("faucet gives 100 NEON then enforces cooldown", async () => {
    await token.connect(user).claim();
    expect(await token.balanceOf(user.address)).to.equal(ethers.parseEther("100"));
    await expect(token.connect(user).claim()).to.be.revertedWith("Cooldown active");
    await time.increase(3601);
    await token.connect(user).claim();
    expect(await token.balanceOf(user.address)).to.equal(ethers.parseEther("200"));
  });

  it("transfers NEON", async () => {
    await token.transfer(user.address, ethers.parseEther("10"));
    expect(await token.balanceOf(user.address)).to.equal(ethers.parseEther("10"));
  });

  it("only owner can mint NEON", async () => {
    await expect(token.connect(user).mint(user.address, 1)).to.be.reverted;
    await token.mint(user.address, 5);
    expect(await token.balanceOf(user.address)).to.equal(5);
  });

  it("mints an Operative by paying NEON and pays the treasury", async () => {
    await token.connect(user).claim();
    await token.connect(user).approve(await nft.getAddress(), ethers.parseEther("50"));
    const before = await token.balanceOf(owner.address);
    await nft.connect(user).mint(0);
    expect(await nft.ownerOf(1)).to.equal(user.address);
    expect(await nft.tierOf(1)).to.equal(0);
    expect(await token.balanceOf(user.address)).to.equal(ethers.parseEther("50"));
    expect(await token.balanceOf(owner.address)).to.equal(before + ethers.parseEther("50"));
  });

  it("reverts without allowance or on bad tier", async () => {
    await token.connect(user).claim();
    await expect(nft.connect(user).mint(0)).to.be.reverted;
    await expect(nft.connect(user).mint(5)).to.be.revertedWith("Invalid tier");
  });

  it("returns on-chain metadata", async () => {
    await token.connect(user).claim();
    await token.connect(user).approve(await nft.getAddress(), ethers.parseEther("50"));
    await nft.connect(user).mint(0);
    const uri = await nft.tokenURI(1);
    expect(uri.startsWith("data:application/json;base64,")).to.equal(true);
    const json = JSON.parse(Buffer.from(uri.split(",")[1], "base64").toString());
    expect(json.name).to.equal("Neon Operative #1");
    expect(json.image.startsWith("data:image/svg+xml;base64,")).to.equal(true);
  });
});
