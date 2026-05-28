import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { globalIgnores } from 'eslint/config'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
      // Advisory React-Compiler-readiness rules (react-hooks v7) that misfire on idiomatic code:
      // `refs` flags the standard "a hook returns a ref for the component to attach" pattern
      // (every read of agent.*/palette.* is treated as a ref access); `set-state-in-effect`
      // flags legitimate animation kickoff in the type-on / agent-run hooks. The correctness
      // rules (rules-of-hooks, exhaustive-deps) remain enabled.
      'react-hooks/refs': 'off',
      'react-hooks/set-state-in-effect': 'off',
    },
  },
])
