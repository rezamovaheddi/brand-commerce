// Lightweight liveness probe independent of the Nest bootstrap.
// Useful on serverless: answers immediately even while the main Nest
// function (api/index.js) is still cold-starting.
module.exports = (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'brand-commerce-api',
    probe: 'fast',
    time: new Date().toISOString(),
  });
};
