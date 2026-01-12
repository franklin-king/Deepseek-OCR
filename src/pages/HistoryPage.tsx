import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  Space, 
  Input, 
  message, 
  Popconfirm, 
  Tag, 
  Row, 
  Col,
  DatePicker,
  Select,
  Tooltip
} from 'antd';
import { SearchOutlined, DeleteOutlined, ExportOutlined, ImportOutlined, EyeOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store';
import { setHistoryRecords, removeHistoryRecord } from '@/store/slices/historySlice';
import { historyService } from '@/services/historyService';
import { HistoryRecord } from '@/types';
import { formatConfidence, formatDuration } from '@/utils/textUtils';

const { RangePicker } = DatePicker;
const { Option } = Select;

const HistoryPage: React.FC = () => {
  const dispatch = useDispatch();
  const { records, loading } = useSelector((state: RootState) => state.history);
  const [searchText, setSearchText] = useState('');
  const [filteredRecords, setFilteredRecords] = useState<HistoryRecord[]>([]);
  const [dateRange, setDateRange] = useState<[any, any] | null>(null);
  const [confidenceFilter, setConfidenceFilter] = useState<string>('all');
  const [messageApi, contextHolder] = message.useMessage();

  useEffect(() => {
    loadHistoryRecords();
  }, []);

  useEffect(() => {
    filterRecords();
  }, [records, searchText, dateRange, confidenceFilter]);

  const loadHistoryRecords = async () => {
    try {
      const loadedRecords = await historyService.getAllRecords();
      dispatch(setHistoryRecords(loadedRecords));
    } catch (error) {
      console.error('Failed to load history records:', error);
      messageApi.error('加载历史记录失败');
    }
  };

  const filterRecords = () => {
    let filtered = [...records];

    // Search filter
    if (searchText.trim()) {
      const searchTerm = searchText.toLowerCase();
      filtered = filtered.filter(record =>
        record.fileName.toLowerCase().includes(searchTerm) ||
        record.ocrResult.toLowerCase().includes(searchTerm)
      );
    }

    // Date range filter
    if (dateRange && dateRange[0] && dateRange[1]) {
      const startDate = dateRange[0].startOf('day').valueOf();
      const endDate = dateRange[1].endOf('day').valueOf();
      filtered = filtered.filter(record =>
        record.timestamp >= startDate && record.timestamp <= endDate
      );
    }

    // Confidence filter
    if (confidenceFilter !== 'all') {
      const threshold = confidenceFilter === 'high' ? 0.9 : 0.7;
      filtered = filtered.filter(record =>
        confidenceFilter === 'high' ? record.confidence >= threshold : record.confidence < threshold
      );
    }

    setFilteredRecords(filtered);
  };

  const handleDelete = async (id: string) => {
    try {
      await historyService.deleteRecord(id);
      dispatch(removeHistoryRecord(id));
      messageApi.success('记录已删除');
    } catch (error) {
      console.error('Failed to delete record:', error);
      messageApi.error('删除记录失败');
    }
  };

  const handleClearAll = async () => {
    try {
      await historyService.clearAllRecords();
      dispatch(setHistoryRecords([]));
      messageApi.success('所有记录已清空');
    } catch (error) {
      console.error('Failed to clear records:', error);
      messageApi.error('清空记录失败');
    }
  };

  const handleExport = async (format: 'json' | 'csv') => {
    try {
      const data = await historyService.exportRecords(format);
      const blob = new Blob([data], { 
        type: format === 'json' ? 'application/json' : 'text/csv' 
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ocr-history-${Date.now()}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      messageApi.success('导出成功');
    } catch (error) {
      console.error('Failed to export records:', error);
      messageApi.error('导出失败');
    }
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const format = file.name.endsWith('.json') ? 'json' : 'csv';
      const count = await historyService.importRecords(text, format);
      await loadHistoryRecords();
      messageApi.success(`成功导入 ${count} 条记录`);
    } catch (error) {
      console.error('Failed to import records:', error);
      messageApi.error('导入失败');
    }

    // Reset file input
    event.target.value = '';
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'green';
    if (confidence >= 0.7) return 'orange';
    return 'red';
  };

  const columns = [
    {
      title: '文件名',
      dataIndex: 'fileName',
      key: 'fileName',
      width: 200,
      ellipsis: {
        showTitle: false,
      },
      render: (text: string) => (
        <Tooltip placement="topLeft" title={text}>
          {text}
        </Tooltip>
      ),
    },
    {
      title: '识别结果',
      dataIndex: 'ocrResult',
      key: 'ocrResult',
      width: 300,
      ellipsis: {
        showTitle: false,
      },
      render: (text: string) => (
        <Tooltip placement="topLeft" title={text}>
          {text.length > 100 ? text.substring(0, 100) + '...' : text}
        </Tooltip>
      ),
    },
    {
      title: '置信度',
      dataIndex: 'confidence',
      key: 'confidence',
      width: 100,
      render: (confidence: number) => (
        <Tag color={getConfidenceColor(confidence)}>
          {formatConfidence(confidence)}
        </Tag>
      ),
    },
    {
      title: '字符数',
      dataIndex: 'characterCount',
      key: 'characterCount',
      width: 80,
      render: (count: number) => count.toLocaleString(),
    },
    {
      title: '处理时间',
      dataIndex: 'processingTime',
      key: 'processingTime',
      width: 100,
      render: (time: number) => formatDuration(time),
    },
    {
      title: '时间',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 150,
      render: (timestamp: number) => new Date(timestamp).toLocaleString(),
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: any, record: HistoryRecord) => (
        <Space size="small">
          <Popconfirm
            title="确定要删除这条记录吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger icon={<DeleteOutlined />} size="small">
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      {contextHolder}
      
      <Card title="历史记录" bordered={false}>
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={12} md={8}>
            <Input
              placeholder="搜索文件名或识别结果"
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <RangePicker
              style={{ width: '100%' }}
              value={dateRange}
              onChange={(dates) => setDateRange(dates as [any, any] | null)}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              style={{ width: '100%' }}
              placeholder="置信度筛选"
              value={confidenceFilter}
              onChange={setConfidenceFilter}
            >
              <Option value="all">全部置信度</Option>
              <Option value="high">高置信度 (≥90%)</Option>
              <Option value="medium">中置信度 (70-90%)</Option>
              <Option value="low">低置信度 (&lt;70%)</Option>
            </Select>
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Space>
              <Button onClick={() => handleExport('json')} icon={<ExportOutlined />}>
                导出JSON
              </Button>
              <Button onClick={() => handleExport('csv')} icon={<ExportOutlined />}>
                导出CSV
              </Button>
              <input
                type="file"
                accept=".json,.csv"
                onChange={handleImport}
                style={{ display: 'none' }}
                id="import-file"
              />
              <label htmlFor="import-file">
                <Button icon={<ImportOutlined />}>
                  导入
                </Button>
              </label>
            </Space>
          </Col>
        </Row>

        <Row style={{ marginBottom: 16 }}>
          <Col span={24}>
            <Space>
              <Popconfirm
                title="确定要清空所有历史记录吗？"
                onConfirm={handleClearAll}
                okText="确定"
                cancelText="取消"
              >
                <Button danger>清空所有记录</Button>
              </Popconfirm>
              <span>共 {filteredRecords.length} 条记录</span>
            </Space>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={filteredRecords}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1000 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
        />
      </Card>
    </div>
  );
};

export default HistoryPage;
