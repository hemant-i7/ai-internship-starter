#!/usr/bin/env node
// scripts/setup.js
// Run this after cloning: node scripts/setup.js

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

console.log("🤖 AI Internship Starter — Setup\n");

// 1. Check Node version
const nodeVersion = parseInt(process.version.slice(1).split(".")[0]);
if (nodeVersion < 18) {
  console.error(`❌ Node.js 18+ required. You have: ${process.version}`);
  console.error("   Install from: https://nodejs.org");
  process.exit(1);
}
console.log(`✅ Node.js ${process.version}`);

// 2. Create .env.local from .env.example
const envExample = path.join(__dirname, "..", ".env.example");
const envLocal = path.join(__dirname, "..", ".env.local");

if (!fs.existsSync(envLocal)) {
  fs.copyFileSync(envExample, envLocal);
  console.log("✅ Created .env.local from .env.example");
  console.log("   ⚠️  Open .env.local and add your API keys!\n");
} else {
  console.log("✅ .env.local already exists");
}

// 3. Check for API keys
const envContent = fs.readFileSync(envLocal, "utf-8");
const hasOpenAI = !envContent.includes("sk-replace-with-your-key");

if (!hasOpenAI) {
  console.log("\n⚠️  OPENAI_API_KEY not set yet.");
  console.log("   1. Open .env.local");
  console.log("   2. Replace 'sk-replace-with-your-key' with your real key");
  console.log("   3. Get a key at: https://platform.openai.com/api-keys\n");
} else {
  console.log("✅ API key detected in .env.local");
}

console.log("\n📦 Installing dependencies...");
try {
  execSync("npm install", { stdio: "inherit", cwd: path.join(__dirname, "..") });
  console.log("\n✅ Dependencies installed");
} catch {
  console.error("❌ npm install failed. Try running it manually.");
  process.exit(1);
}

console.log("\n🚀 Ready! Run: npm run dev");
console.log("   Then open: http://localhost:3000\n");
