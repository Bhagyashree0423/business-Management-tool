const path = require('path');  
// old onee
module.exports = {  
  entry: './src/index.js', // Update this path to your entry file if different  
  output: {  
    filename: 'bundle.js', // The name for the bundled file  
    path: path.resolve(__dirname, 'dist'), // Output directory  
  },  
  module: {  
    rules: [  
      {  
        test: /\.js$/,  
        exclude: /node_modules/,  
        use: {  
          loader: 'babel-loader',  
          options: {  
            presets: ['@babel/preset-env'],  
          },  
        },  
      },  
    ],  
  },  
  mode: 'production', // Change to 'development' during development  
};