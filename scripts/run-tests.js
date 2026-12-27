const { execSync } = require('child_process')
try {
  execSync('node ./src/match/match.test.js', { stdio: 'inherit' })
  execSync('node ./src/utils/search.test.js', { stdio: 'inherit' })
  process.exit(0)
} catch (e) {
  process.exit(1)
}
