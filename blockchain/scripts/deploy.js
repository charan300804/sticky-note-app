const hre = require("hardhat");

async function main() {
    const [deployer] = await hre.ethers.getSigners();
    console.log("Deploying contracts with the account:", deployer.address);

    const StickyNote = await hre.ethers.getContractFactory("StickyNote");
    const stickyNote = await StickyNote.deploy();

    await stickyNote.waitForDeployment();
    const address = await stickyNote.getAddress();

    console.log("StickyNote deployed to:", address);
    console.log("Copy this address to your backend .env file as CONTRACT_ADDRESS");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
