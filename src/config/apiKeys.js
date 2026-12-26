// Keys are configured locally; none are shipped or active by default.
module.exports = (process.env.GATEWAY_PARTNER_API_KEYS || "")
  .split(",").map(key => key.trim()).filter(key => key.length >= 24)
  .map((key, index) => ({ key, name: `Partner ${index + 1}`, active: true }));
