import React from 'react';
import { Progress, Card, Space, Typography, Tag } from 'antd';
import { formatConfidence } from '@/utils/textUtils';
import { LoadingOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

const { Text } = Typography;

const OCRProgress: React.FC = () => {
  const { isRecognizing, progress, result, error } = useSelector((state: RootState) => state.ocr);
  const { currentFile } = useSelector((state: RootState) => state.files);

  if (!isRecognizing && !result && !error) {
    return null;
  }

  const getStatusColor = () => {
    if (error) return 'red';
    if (progress === 100) return 'green';
    return 'blue';
  };

  const getStatusIcon = () => {
    if (error) return <CloseCircleOutlined />;
    if (progress === 100) return <CheckCircleOutlined />;
    return <LoadingOutlined spin />;
  };

  const getStatusText = () => {
    if (error) return '识别失败';
    if (progress === 100) return '识别完成';
    if (progress === 0) return '准备识别';
    return '正在识别';
  };

  const formatProgress = (percent: number) => {
    if (percent === 100) return '完成';
    return `${percent.toFixed(1)}%`;
  };

  return (
    <Card size="small" style={{ marginBottom: 16 }}>
      <Space direction="vertical" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Space>
            {getStatusIcon()}
            <Text strong>{getStatusText()}</Text>
            <Tag color={getStatusColor()}>{formatProgress(progress)}</Tag>
          </Space>
          {currentFile && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              文件: {currentFile.name}
            </Text>
          )}
        </div>

        <Progress
          percent={progress}
          status={error ? 'exception' : progress === 100 ? 'success' : 'active'}
          showInfo={false}
          strokeColor={getStatusColor()}
        />

        {result && (
          <div style={{ padding: 8, backgroundColor: '#f6ffed', borderRadius: 4 }}>
            <Space>
              <Text type="secondary" style={{ fontSize: 12 }}>识别结果：</Text>
              <Tag color="green">置信度: {formatConfidence(result.confidence)}</Tag>
              <Text type="secondary" style={{ fontSize: 12 }}>
                字符数: {result.text.length}
              </Text>
              <Text type="secondary" style={{ fontSize: 12 }}>
                耗时: {(result.processingTime / 1000).toFixed(2)}s
              </Text>
            </Space>
          </div>
        )}

        {error && (
          <div style={{ padding: 8, backgroundColor: '#fff1f0', borderRadius: 4 }}>
            <Text type="danger" style={{ fontSize: 12 }}>
              错误: {error}
            </Text>
          </div>
        )}

        {isRecognizing && (
          <div style={{ padding: 8, backgroundColor: '#e6f7ff', borderRadius: 4 }}>
            <Text type="secondary" style={{ fontSize: 12 }}>
              正在处理图像，请稍候...
            </Text>
          </div>
        )}
      </Space>
    </Card>
  );
};

export default OCRProgress;
