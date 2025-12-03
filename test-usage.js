const { validateEnv, validators } = require('./dist/src/index.js');
const path = require('path');
const fs = require('fs');

// Create a dummy .env file for testing
const envPath = path.resolve(__dirname, '.env.manual-test');
fs.writeFileSync(envPath, `
PORT=8080
API_URL=https://api.example.com
ENABLE_FEATURE=true
USER_ROLE=admin
`);

console.log('Created .env.manual-test');

try {
  console.log('Validating environment variables...');

  const env = validateEnv({
    PORT: validators.port(),
    API_URL: validators.url(),
    ENABLE_FEATURE: validators.boolean(),
    USER_ROLE: validators.string({ enum: ['admin', 'user'] }),
    OPTIONAL_VAR: validators.string({ required: false, default: 'default_value' }),
  }, {
    path: envPath,
    strict: false // Disabled for demo to avoid system env conflicts
  });

  console.log('✅ Validation successful!');
  console.log('Parsed Env:', env);

} catch (error) {
  console.error('❌ Validation failed:', error.message);
} finally {
  // Cleanup
  if (fs.existsSync(envPath)) {
    fs.unlinkSync(envPath);
    console.log('Cleaned up .env.manual-test');
  }
}
