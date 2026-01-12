import React from 'react';
import { Row, Col, Card, Space, Typography } from 'antd';
import FileUpload from '@/components/FileUpload';
import OCRControl from '@/components/OCRControl';
import TextEditor from '@/components/TextEditor';
import OCRProgress from '@/components/OCRProgress';

const { Title } = Typography;

const HomePage: React.FC = () => {
  return (
    <div style={{ padding: '24px' }}>
      
      <Row gutter={[24, 24]}>
        {/* Left Column - File Upload and OCR Control */}
        <Col xs={24} lg={8}>
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            {/* File Upload Card */}
            <Card title="文件上传" bordered={false}>
              <FileUpload />
            </Card>

            {/* OCR Control Card */}
            <Card title="OCR控制" bordered={false}>
              <OCRControl />
            </Card>

            {/* OCR Progress Card */}
            <Card title="识别进度" bordered={false}>
              <OCRProgress />
            </Card>
          </Space>
        </Col>

        {/* Right Column - Text Editor */}
        <Col xs={24} lg={16}>
          <Card title="文本编辑器" bordered={false} style={{ height: '100%' }}>
            <TextEditor />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default HomePage;
