const { execSync } = require('child_process')
try {
  execSync('node ./src/utils/search.test.js', { stdio: 'inherit' })
  // The flag lets Node read the TypeScript file under test.
  execSync('node --experimental-strip-types --no-warnings ./src/feedback/timing.test.js', { stdio: 'inherit' })
  process.exit(0)
} catch (e) {
  process.exit(1)
}
