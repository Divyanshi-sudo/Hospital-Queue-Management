import serverless from "serverless-http";
import { createServer } from "../server";

const app = createServer();

// Export the serverless handler for Vercel
export default serverless(app);
