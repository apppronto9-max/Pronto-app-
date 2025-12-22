import('../index.js').catch(err => {
  console.error('Failed to start Prontô:', err);
  process.exit(1);
});
