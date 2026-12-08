/// <reference types="node" />
import { expect, test } from '@jest/globals';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

test('运行时原生配置来自正式 NativeComponent 声明，没有另维护字段副本', () => {
  expect(() =>
    execFileSync(
      process.execPath,
      ['scripts/generate-toast-view.cjs', '--check'],
      { cwd: path.resolve(__dirname, '../..'), stdio: 'pipe' }
    )
  ).not.toThrow();
});
