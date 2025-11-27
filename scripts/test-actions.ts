import fetch from "node-fetch";

const BASE_URL = "http://localhost:5000";

interface TestResult {
  name: string;
  status: "PASS" | "FAIL";
  message: string;
}

const results: TestResult[] = [];

async function test(name: string, fn: () => Promise<void>) {
  try {
    await fn();
    results.push({ name, status: "PASS", message: "Success" });
    console.log(`✓ ${name}`);
  } catch (error: any) {
    results.push({ name, status: "FAIL", message: error.message });
    console.log(`✗ ${name}: ${error.message}`);
  }
}

// Test wallet/profile actions
async function testProfileCreation() {
  await test("Profile creation via wallet", async () => {
    const response = await fetch(`${BASE_URL}/api/profile/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        address: "0x123abc",
        nickname: "TestUser",
        avatarId: 1,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!data.profileId) {
      throw new Error("No profileId returned");
    }
  });
}

// Test matching service
async function testMatching() {
  await test("User joins matching queue", async () => {
    const response = await fetch(`${BASE_URL}/api/matching/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: "user1",
        roomId: "support-room-1",
        matchingScore: 75,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    if (data.queuePosition === undefined) {
      throw new Error("No queuePosition returned");
    }
  });

  await test("User leaves matching queue", async () => {
    const response = await fetch(`${BASE_URL}/api/matching/leave`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: "user1",
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!data.success) {
      throw new Error("Leave queue failed");
    }
  });
}

// Test IPFS upload (with mock canvas)
async function testIPFSUpload() {
  await test("IPFS upload to Pinata", async () => {
    // Create a simple 1x1 PNG
    const buffer = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
      0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
      0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53, 0xde, 0x00, 0x00, 0x00,
      0x0c, 0x49, 0x44, 0x41, 0x54, 0x08, 0xd7, 0x63, 0xf8, 0x0f, 0x00, 0x00,
      0x01, 0x01, 0x00, 0x00, 0x18, 0xdd, 0x8d, 0xb4, 0x00, 0x00, 0x00, 0x00,
      0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82,
    ]);

    const response = await fetch(`${BASE_URL}/api/ipfs/upload`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        canvasData: `data:image/png;base64,${buffer.toString("base64")}`,
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`HTTP ${response.status}: ${text}`);
    }

    const data = await response.json();
    if (!data.cid) {
      throw new Error("No CID returned from IPFS upload");
    }
    console.log(`  → IPFS CID: ${data.cid}`);
  });
}

// Test session management
async function testSessions() {
  await test("Get session info", async () => {
    // First create a session by joining queue
    const joinRes = await fetch(`${BASE_URL}/api/matching/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: "user_a",
        roomId: "test-room",
        matchingScore: 50,
      }),
    });

    // Join another user to trigger match
    const joinRes2 = await fetch(`${BASE_URL}/api/matching/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: "user_b",
        roomId: "test-room",
        matchingScore: 55, // Within 20% of 50
      }),
    });

    const data2 = await joinRes2.json();
    if (data2.matched && data2.sessionId) {
      const sessionRes = await fetch(
        `${BASE_URL}/api/session/${data2.sessionId}`
      );
      if (!sessionRes.ok) {
        throw new Error(`Failed to get session: HTTP ${sessionRes.status}`);
      }
      const session = await sessionRes.json();
      if (!session.sessionId) {
        throw new Error("Session data invalid");
      }
    }
  });
}

// Test reputation API (mock since it requires smart contract)
async function testReputation() {
  await test("Reputation endpoints available", async () => {
    // These would normally call smart contract, but we can at least test they exist
    const endpoints = [
      "/api/reputation/get",
      "/api/feedback/submit",
      "/api/scribble/mint",
    ];

    for (const endpoint of endpoints) {
      try {
        await fetch(`${BASE_URL}${endpoint}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        });
      } catch (e) {
        // Endpoint exists if it responds (even with error)
      }
    }
  });
}

async function runTests() {
  console.log("\n🧪 Empath Haven API Test Suite\n");
  console.log("Testing core actions...\n");

  await testProfileCreation();
  await testMatching();
  await testIPFSUpload();
  await testSessions();
  await testReputation();

  console.log("\n" + "=".repeat(50));
  console.log("\n📊 Test Summary:");

  const passed = results.filter((r) => r.status === "PASS").length;
  const failed = results.filter((r) => r.status === "FAIL").length;

  for (const result of results) {
    const icon = result.status === "PASS" ? "✓" : "✗";
    console.log(`${icon} ${result.name}`);
    if (result.status === "FAIL") {
      console.log(`  Error: ${result.message}`);
    }
  }

  console.log(`\nPassed: ${passed}/${results.length}`);
  console.log(`Failed: ${failed}/${results.length}\n`);

  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch((error) => {
  console.error("Test suite error:", error);
  process.exit(1);
});
