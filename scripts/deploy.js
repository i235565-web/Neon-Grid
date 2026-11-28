const hre = require("hardhat");
const fs = require("fs");

async function main() {
  const token = await hre.ethers.deployContract("NeonCredits");
  await token.waitForDeployment();
  const tokenAddress = await token.getAddress();

  const nft = await hre.ethers.deployContract("NeonOperative", [tokenAddress]);
  await nft.waitForDeployment();
  const nftAddress = await nft.getAddress();

  const config = {
    chainId: Number(hre.network.config.chainId),
    token: tokenAddress,
    nft: nftAddress,
  };
  fs.writeFileSync("frontend/config.js", `window.CONFIG = ${JSON.stringify(config, null, 2)};\n`);

  console.log("NeonCredits (NEON):", tokenAddress);
  console.log("NeonOperative (OPS):", nftAddress);
  console.log("frontend/config.js updated");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
