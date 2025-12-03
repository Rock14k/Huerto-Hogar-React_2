const webpack = require('webpack');

module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      // Configurar fallbacks para módulos de Node.js que axios necesita
      webpackConfig.resolve.fallback = {
        ...webpackConfig.resolve.fallback,
        "http": false,
        "https": false,
        "stream": false,
        "crypto": false,
        "url": false,
        "zlib": false,
        "util": false,
        "assert": false,
        "http2": false,
      };
      
      // Ignorar warnings de módulos de Node.js
      webpackConfig.ignoreWarnings = [
        /Failed to parse source map/,
        /Module not found.*node_modules/,
      ];

      return webpackConfig;
    },
  },
};

