// Vercel serverless function entry — delegates to the compiled Nest handler
// (dist/vercel-handler.js produced by `nest build` in the build command).
// The handler boots the app on cold start and caches the Express instance
// across warm invocations.
const handler = require('../dist/vercel-handler.js').default;

module.exports = handler;
exports.default = handler;
