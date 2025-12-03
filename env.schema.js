const { validators } = require('./dist/src/index.js');

module.exports = {
  schema: {
    PORT: validators.port({ default: 3000 }),
    NODE_ENV: validators.string({ enum: ['development', 'production', 'test'], default: 'development' }),
    API_KEY: validators.string({ required: false }),
  }
};
