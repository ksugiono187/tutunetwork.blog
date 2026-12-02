import assert from 'node:assert/strict';
import { test } from 'node:test';
import { classifyDnsblResponse, compareRegistrationCountry } from '../src/utils/ipDiagnostics.ts';

test('DNS service failures and missing responses never become a clean result', () => {
  for (const response of [undefined, null, {}, { Status: 2 }, { Status: 5 }, { Status: 0 }]) {
    assert.equal(classifyDnsblResponse(response, ['127.0.0.2']), 'unknown');
  }
});

test('DNSBL requires the provider listing code in an A record', () => {
  assert.equal(classifyDnsblResponse({ Status: 3 }, ['127.0.0.2']), 'not-listed');
  assert.equal(classifyDnsblResponse({ Status: 0, Answer: [{ type: 1, data: '127.0.0.2' }] }, ['127.0.0.2']), 'listed');
  assert.equal(classifyDnsblResponse({ Status: 0, Answer: [{ type: 1, data: '127.0.0.100' }] }, ['127.0.0.100']), 'listed');
  for (const answer of [{ type: 5, data: '127.0.0.2' }, { type: 1, data: '127.255.255.254' }, { type: 1, data: '192.0.2.1' }]) {
    assert.equal(classifyDnsblResponse({ Status: 0, Answer: [answer] }, ['127.0.0.2']), 'unknown');
  }
});

test('country comparison preserves unknown and only describes database agreement', () => {
  assert.equal(compareRegistrationCountry(' hk ', 'HK'), 'match');
  assert.equal(compareRegistrationCountry('GB', 'HK'), 'mismatch');
  for (const [registration, geo] of [['', 'HK'], ['HK', ''], ['unknown', 'HK'], ['HK', '-']]) {
    assert.equal(compareRegistrationCountry(registration, geo), 'unknown');
  }
});
