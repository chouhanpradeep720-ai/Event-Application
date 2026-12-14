require("dotenv").config();
const app = require("./app");
const { pool, initializeDatabase } = require("./db");

const port = Number(process.env.PORT) || 3000;

async function start() {
  try {
    await initializeDatabase();
    app.listen(port, () => console.log(`EventHub running on port ${port}`));
  } catch (error) {
    console.error("Could not start EventHub:", error.message);
    process.exit(1);
  }
}

start();

process.on("SIGTERM", async () => {
  await pool.end();
  process.exit(0);
});
