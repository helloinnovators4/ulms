import { readHost, readPort } from './runtime-config';

describe('runtime configuration', () => {
  it('uses safe defaults', () => {
    expect(readPort(undefined)).toBe(3000);
    expect(readHost(undefined)).toBe('0.0.0.0');
  });

  it('accepts a valid port and trims host', () => {
    expect(readPort('8080')).toBe(8080);
    expect(readHost(' 127.0.0.1 ')).toBe('127.0.0.1');
  });

  it.each(['0', '-1', '65536', '3.5', '3000abc', ' 3000 '])(
    'rejects invalid port %s',
    (value) => {
      expect(() => readPort(value)).toThrow(
        'PORT must be an integer between 1 and 65535',
      );
    },
  );
});
