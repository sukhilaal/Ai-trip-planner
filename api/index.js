const path = require("path");

// Ensure server/dist resolves dependencies from server/node_modules on Vercel
const serverNodeModules = path.join(__dirname, "..", "server", "node_modules");
if (!module.paths.includes(serverNodeModules)) {
  module.paths.unshift(serverNodeModules);
}

const appModule = require("../server/dist/index.js");
module.exports = appModule.default || appModule;
