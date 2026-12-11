import dns from "node:dns";
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

// Node's resolver can end up pointing only at a loopback address (e.g. 127.0.0.1) that
// refuses queries. That breaks the `mongodb+srv://` lookup with `querySrv ECONNREFUSED`
// even though the system DNS works. Keep any real servers Node found and add public
// resolvers as a fallback.
const usableServers = dns.getServers().filter((server) => !/^(127\.|\[?::1)/.test(server));
dns.setServers([...usableServers, "8.8.8.8", "1.1.1.1"]);

// Connect over IPv4. On networks that route IPv6 through a NAT64 gateway, the gateway's
// address isn't on the Atlas allow-list, so Atlas closes the connection; IPv4 goes out from
// the allow-listed address.
const CONNECT_OPTIONS = { family: 4 };

// Mongoose never retries a failed *first* connection: the server would keep running and
// every query would wait 10s and fail. So keep trying, waiting a little longer each time.
const FIRST_RETRY_MS = 5_000;
const MAX_RETRY_MS = 30_000;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let isWatching = false;

/** Logs drops and recoveries after the first connection (the driver reconnects by itself). */
function watchConnection() {
  if (isWatching) return;
  isWatching = true;
  let hasConnected = false;
  let isClosing = false; // set when the app closes the connection on purpose
  mongoose.connection.on("connected", () => {
    hasConnected = true;
    isClosing = false;
  });
  mongoose.connection.on("disconnecting", () => {
    isClosing = true;
  });
  mongoose.connection.on("disconnected", () => {
    if (hasConnected && !isClosing) console.warn("Lost the MongoDB connection. Reconnecting...");
  });
  mongoose.connection.on("reconnected", () => console.log("Reconnected to MongoDB"));
}

const connectdb = async () => {
  if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is not set, so the server can't reach MongoDB. Add it to Backend/.env and restart.");
    return;
  }
  watchConnection();

  for (let attempt = 1; ; attempt += 1) {
    try {
      await mongoose.connect(process.env.MONGO_URI, CONNECT_OPTIONS);
      console.log(attempt === 1 ? "Connected to MongoDB" : `Connected to MongoDB (attempt ${attempt})`);
      return;
    } catch (error) {
      const delay = Math.min(FIRST_RETRY_MS * attempt, MAX_RETRY_MS);
      console.error(
        `Couldn't connect to MongoDB (attempt ${attempt}): ${error.message}\n` +
          `Trying again in ${delay / 1000}s. Requests that need the database will fail until then.`,
      );
      await wait(delay);
    }
  }
};

export default connectdb;