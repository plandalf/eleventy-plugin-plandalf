export default [
  {
    rules: {
      'no-unused-vars': 'error',
      'no-undef': 'error',
      'no-unreachable': 'error',
    },
    languageOptions: {
      sourceType: 'commonjs',
      globals: { document: 'readonly', URL: 'readonly' },
    },
  },
]
