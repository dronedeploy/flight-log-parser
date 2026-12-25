import 'jest';

import { parseLog } from '../parser';
import { FlightLog } from '../types';

const path = require('path');
const fs = require('fs');
const truncatedLog = path.join(__dirname, '/../../testlog/truncated.log');

describe('test parsing troublesome logs', () => {
  describe('metadata and footer lines with a long whitespace run and an embedded CR', () => {
    // Before the fix each of these lines made the metadata regexes backtrack quadratically.
    const craftedValue = (ws: number) => ' '.repeat(ws) + 'x\ry';

    it('should ignore them quickly and still parse the rest of the log', async () => {
      const log = [
        '#DroneDeploy\t1.0.0',
        'Session ID' + craftedValue(1000),  // Under the length limit, so the regex runs and fails.
        'Aircraft Name' + craftedValue(100000),  // Over the length limit, so it is ignored.
        'Device Model\tiPad',
        'Date/Time (UTC)\tElapsed Time (sec)',
        '05/23/2018 20:54:10\t1.5',
        'Date/Time (UTC)' + craftedValue(100000),
        'Elapsed Time (sec)' + craftedValue(100000),
      ].join('\n');

      const { metaData } = await parseLog(log);

      expect(metaData.appVersion).toEqual('1.0.0');
      expect(metaData.session.id).toEqual('N/A');
      expect(metaData.aircraft.name).toEqual('N/A');
      expect(metaData.device.model).toEqual('iPad');
      expect(metaData.session.elapsed).toEqual(1.5);
      expect((metaData.session.end as Date).toISOString()).toEqual('2018-05-23T20:54:10.000Z');
    });
  });

  describe('truncated log file', () => {
    let parsedLog: FlightLog;

    beforeEach(async () => {
      const log = fs.readFileSync(truncatedLog, { encoding: 'utf8' });
      parsedLog = await parseLog(log);
    });

    it('should approximate a valid elapsed time based on the last log row', () => {
      const { metaData } = parsedLog;

      expect(metaData.session.elapsed).toBe(8.074);
    });

    it('should approximate a valid end date based on the last log row', () => {
      const { metaData } = parsedLog;

      expect((metaData.session.end as Date).toISOString()).toBe('2018-06-04T20:32:38.000Z');
    });
  });
});
