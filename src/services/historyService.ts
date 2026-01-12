import { HistoryRecord, HistoryService as IHistoryService } from '@/types';

export class HistoryService implements IHistoryService {
  private readonly STORAGE_KEY = 'ocr-history';
  private readonly MAX_RECORDS = 1000;

  async getAllRecords(): Promise<HistoryRecord[]> {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (!stored) return [];
      
      const records = JSON.parse(stored) as HistoryRecord[];
      
      // Validate records
      return records.filter(record => 
        record.id && 
        record.fileName && 
        record.timestamp && 
        typeof record.confidence === 'number' &&
        typeof record.characterCount === 'number'
      );
    } catch (error) {
      console.error('Failed to load history records:', error);
      return [];
    }
  }

  async addRecord(record: Omit<HistoryRecord, 'id' | 'timestamp'>): Promise<HistoryRecord> {
    try {
      const newRecord: HistoryRecord = {
        ...record,
        id: this.generateId(),
        timestamp: Date.now(),
      };

      const records = await this.getAllRecords();
      
      // Add new record at the beginning
      records.unshift(newRecord);
      
      // Limit records count
      if (records.length > this.MAX_RECORDS) {
        records.splice(this.MAX_RECORDS);
      }

      // Save to storage
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(records));
      
      return newRecord;
    } catch (error) {
      console.error('Failed to add history record:', error);
      throw new Error('添加历史记录失败');
    }
  }

  async deleteRecord(id: string): Promise<void> {
    try {
      const records = await this.getAllRecords();
      const filteredRecords = records.filter(record => record.id !== id);
      
      if (filteredRecords.length === records.length) {
        throw new Error('记录不存在');
      }

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredRecords));
    } catch (error) {
      console.error('Failed to delete history record:', error);
      throw new Error('删除历史记录失败');
    }
  }

  async clearAllRecords(): Promise<void> {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear history records:', error);
      throw new Error('清空历史记录失败');
    }
  }

  async searchRecords(query: string): Promise<HistoryRecord[]> {
    try {
      const records = await this.getAllRecords();
      
      if (!query.trim()) {
        return records;
      }

      const searchTerm = query.toLowerCase();
      
      return records.filter(record => 
        record.fileName.toLowerCase().includes(searchTerm) ||
        record.ocrResult.toLowerCase().includes(searchTerm) ||
        record.processingTime.toString().includes(searchTerm)
      );
    } catch (error) {
      console.error('Failed to search history records:', error);
      return [];
    }
  }

  async getRecordById(id: string): Promise<HistoryRecord | null> {
    try {
      const records = await this.getAllRecords();
      return records.find(record => record.id === id) || null;
    } catch (error) {
      console.error('Failed to get history record:', error);
      return null;
    }
  }

  async exportRecords(format: 'json' | 'csv'): Promise<string> {
    try {
      const records = await this.getAllRecords();
      
      if (format === 'json') {
        return JSON.stringify(records, null, 2);
      } else if (format === 'csv') {
        return this.convertToCSV(records);
      } else {
        throw new Error('不支持的导出格式');
      }
    } catch (error) {
      console.error('Failed to export history records:', error);
      throw new Error('导出历史记录失败');
    }
  }

  async importRecords(data: string, format: 'json' | 'csv'): Promise<number> {
    try {
      let importedRecords: HistoryRecord[] = [];
      
      if (format === 'json') {
        importedRecords = JSON.parse(data) as HistoryRecord[];
      } else if (format === 'csv') {
        importedRecords = this.parseCSV(data);
      } else {
        throw new Error('不支持的导入格式');
      }

      // Validate and filter records
      const validRecords = importedRecords.filter(record => 
        record.fileName && 
        record.timestamp && 
        typeof record.confidence === 'number' &&
        typeof record.characterCount === 'number'
      );

      if (validRecords.length === 0) {
        throw new Error('没有有效的记录可以导入');
      }

      // Generate new IDs for imported records
      const recordsWithNewIds = validRecords.map(record => ({
        ...record,
        id: this.generateId(),
        timestamp: record.timestamp || Date.now(),
      }));

      // Merge with existing records
      const existingRecords = await this.getAllRecords();
      const allRecords = [...recordsWithNewIds, ...existingRecords];
      
      // Remove duplicates based on file name and timestamp
      const uniqueRecords = allRecords.filter((record, index, self) =>
        index === self.findIndex(r => 
          r.fileName === record.fileName && r.timestamp === record.timestamp
        )
      );

      // Limit records count
      if (uniqueRecords.length > this.MAX_RECORDS) {
        uniqueRecords.splice(this.MAX_RECORDS);
      }

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(uniqueRecords));
      
      return recordsWithNewIds.length;
    } catch (error) {
      console.error('Failed to import history records:', error);
      throw new Error('导入历史记录失败');
    }
  }

  private generateId(): string {
    return `hist_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private convertToCSV(records: HistoryRecord[]): string {
    const headers = ['文件名', '识别结果', '置信度', '字符数', '处理时间(ms)', '时间戳'];
    const rows = records.map(record => [
      record.fileName,
      record.ocrResult.replace(/"/g, '""'), // Escape quotes
      record.confidence,
      record.characterCount,
      record.processingTime,
      new Date(record.timestamp).toISOString(),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => 
        row.map(cell => 
          typeof cell === 'string' && (cell.includes(',') || cell.includes('"')) 
            ? `"${cell}"` 
            : cell
        ).join(',')
      )
    ].join('\n');

    return csvContent;
  }

  private parseCSV(csvData: string): HistoryRecord[] {
    const lines = csvData.split('\n').filter(line => line.trim());
    const headers = lines[0].split(',').map(h => h.trim());
    
    return lines.slice(1).map(line => {
      const values = this.parseCSVLine(line);
      const record: Partial<HistoryRecord> = {};
      
      headers.forEach((header, index) => {
        const value = values[index] || '';
        
        switch (header) {
          case '文件名':
            record.fileName = value;
            break;
          case '识别结果':
            record.ocrResult = value;
            break;
          case '置信度':
            record.confidence = parseFloat(value) || 0;
            break;
          case '字符数':
            record.characterCount = parseInt(value) || 0;
            break;
          case '处理时间(ms)':
            record.processingTime = parseInt(value) || 0;
            break;
          case '时间戳':
            record.timestamp = new Date(value).getTime() || Date.now();
            break;
        }
      });
      
      return record as HistoryRecord;
    });
  }

  private parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const nextChar = line[i + 1];
      
      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          current += '"';
          i++; // Skip next quote
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current);
    return result;
  }
}

// Export singleton instance
export const historyService = new HistoryService();