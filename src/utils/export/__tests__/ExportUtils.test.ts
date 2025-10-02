/**
 * ExportUtils.test.ts
 * Unit tests for exportToJSON and exportToCSV utilities.
 */
import { exportToJSON, exportToCSV } from '../ExportUtils';
import { ProjectData } from '../../storage/StorageUtils';

jest.mock('react-native-fs', () => ({
  writeFile: jest.fn().mockResolvedValue(undefined),
  DocumentDirectoryPath: '/mock/documents',
  ExternalDirectoryPath: '/mock/external',
}));
jest.mock('react-native', () => ({
  Platform: { OS: 'ios' },
}));

const mockProject: ProjectData = {
  id: '1',
  name: 'Test Project',
  createdAt: 1234567890,
  updatedAt: 1234567890,
  version: 1,
  roomType: 'rectangular',
  dimensions: { width: 10, length: 20 },
  unit: 'meters',
  images: [],
  tileConfig: { pattern: 'grid', tileWidth: 10, tileHeight: 10, groutWidth: 2, tileColor: '#fff', groutColor: '#000', unit: 'meters' },
  layoutResults: { totalTiles: 100, wholeTiles: 90, cutTiles: 10, wastagePercentage: 5 },
};

describe('exportToJSON', () => {
  it('writes a JSON file with correct content and path', async () => {
    const path = await exportToJSON(mockProject, 'test.json');
    expect(path).toContain('test.json');
    const RNFS = require('react-native-fs');
    expect(RNFS.writeFile).toHaveBeenCalledWith(
      expect.stringContaining('test.json'),
      JSON.stringify(mockProject, null, 2),
      'utf8'
    );
  });

  it('throws on write error', async () => {
    const RNFS = require('react-native-fs');
    RNFS.writeFile.mockRejectedValueOnce(new Error('fail'));
    await expect(exportToJSON(mockProject, 'fail.json')).rejects.toThrow('fail');
  });
});

describe('exportToCSV', () => {
  it('writes a CSV file with correct content and path', async () => {
    const path = await exportToCSV(mockProject, 'test.csv');
    expect(path).toContain('test.csv');
    const RNFS = require('react-native-fs');
    expect(RNFS.writeFile).toHaveBeenCalledWith(
      expect.stringContaining('test.csv'),
      expect.stringContaining('Project Name'),
      'utf8'
    );
  });

  it('throws on write error', async () => {
    const RNFS = require('react-native-fs');
    RNFS.writeFile.mockRejectedValueOnce(new Error('fail'));
    await expect(exportToCSV(mockProject, 'fail.csv')).rejects.toThrow('fail');
  });
}); 