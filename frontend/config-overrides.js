/**
 * Webpack config overrides for Create React App
 * Fixes face-api.js 'fs' module not found warning in browser environment
 */
module.exports = function override(config, env) {
  // Add fallback for Node.js core modules that aren't available in browser
  config.resolve.fallback = {
    ...config.resolve.fallback,
    fs: false,
    path: false,
    os: false,
  };

  // Ignore warnings for these modules
  config.ignoreWarnings = [
    {
      module: /node_modules\/face-api\.js/,
    },
  ];

  return config;
};
