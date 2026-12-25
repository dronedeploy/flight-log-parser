import { parseLog } from '../flight-log-parser';

const header = (names: string[]) => ['Date/Time (UTC)', 'Elapsed Time (sec)', ...names].join('\t');

describe('parser limits', () => {
  it('rejects a header with more than maxColumns columns', async () => {
    const names = Array.from({ length: 600 }, (_, i) => `c${i}`);
    await expect(parseLog(`${header(names)}\nx\n`)).rejects.toThrow(/maximum of 512/);
  });

  it('rejects integer-like column names', async () => {
    await expect(parseLog(`${header(['1000'])}\nx\n`)).rejects.toThrow(/integer-like/);
  });

  it('rejects more than maxRows rows, and the limit can be changed', async () => {
    const log = `${header([])}\n${'x\n'.repeat(11)}`;
    await expect(parseLog(log, { maxRows: 10 })).rejects.toThrow(/maximum of 10 rows/);
    const parsed = await parseLog(log, { maxRows: 11 });
    expect(parsed.rows).toHaveLength(11);
    const footerFirst = `${header([])}\nx\nElapsed Time (sec)\t1\n${'x\n'.repeat(11)}`;
    await expect(parseLog(footerFirst, { maxRows: 10 })).rejects.toThrow(/maximum of 10 rows/);
  });

  it('stores unknown columns only when the row has a cell for them', async () => {
    const parsed = await parseLog(`${header(['Extra A', 'Info', 'Extra B'])}\n2018-06-04T20:32:38\t1\tfoo\n`);
    const row = parsed.rows[0] as any;
    expect(row['Extra A']).toBe('foo');
    expect('Extra B' in row).toBe(false);
    // Known columns keep their previous value for a missing cell.
    expect('Info' in row).toBe(true);
  });
});
