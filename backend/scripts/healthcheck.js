#!/usr/bin/env node
const port = process.env.API_PORT || '3002';
const path = '/api/health/live';

require('http')
  .get(`http://127.0.0.1:${port}${path}`, response => {
    process.exit(response.statusCode === 200 ? 0 : 1);
  })
  .on('error', () => process.exit(1));
