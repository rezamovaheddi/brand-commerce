// Vercel serverless function entry (repo-root api/ directory is what Vercel
// discovers for framework-less projects). Delegates to the compiled Nest
// handler (apps/api/dist/vercel-handler.js produced by the build command).
// The handler boots the app on cold start and caches the Express instance
// across warm invocations.
const handler = require('../apps/api/dist/vercel-handler.js').default;

module.exports = handler;
exports.default = handler;
