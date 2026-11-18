const js = require('@eslint/js')
const globals = require('globals')

module.exports = [
  { ignores: ['build/**'] },
  { files: ['**/*.js'], languageOptions: { globals: { ...globals.node } }, rules: { ...js.configs.recommended.rules, 'no-console': 'off' } }
]
