import React, { useState, useEffect } from 'react';
import { Card, Form, Select, Switch, InputNumber, Button, Space, message, Row, Col, Divider, Input } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store';
import { updateSettings, resetSettings } from '@/store/slices/settingsSlice';

const { Option } = Select;

const SettingsPage: React.FC = () => {
  const dispatch = useDispatch();
  const settings = useSelector((state: RootState) => state.settings);
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();

  useEffect(() => {
    form.setFieldsValue(settings);
  }, [settings, form]);

  const handleSave = (values: any) => {
    dispatch(updateSettings(values));
    messageApi.success('设置已保存');
  };

  const handleReset = () => {
    dispatch(resetSettings());
    form.setFieldsValue(settings);
    messageApi.info('设置已重置为默认值');
  };

  return (
    <div style={{ padding: '24px' }}>
      {contextHolder}
      
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={12}>
          <Card title="OCR设置" bordered={false}>
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSave}
              initialValues={settings}
            >
              <Form.Item
                label="默认语言"
                name="defaultLanguage"
                rules={[{ required: true, message: '请选择默认语言' }]}
              >
                <Select placeholder="选择OCR语言" mode="multiple">
                  <Option value="chi_sim">简体中文</Option>
                  <Option value="chi_tra">繁体中文</Option>
                  <Option value="eng">英文</Option>
                  <Option value="jpn">日文</Option>
                  <Option value="kor">韩文</Option>
                  <Option value="deu">德文</Option>
                  <Option value="fra">法文</Option>
                  <Option value="spa">西班牙文</Option>
                </Select>
              </Form.Item>

              <Form.Item
                label="OCR引擎模式 (OEM)"
                name="oem"
                tooltip="OCR引擎模式，影响识别精度和速度"
              >
                <Select>
                  <Option value={0}>仅LSTM神经网络</Option>
                  <Option value={1}>仅传统引擎</Option>
                  <Option value={2}>LSTM + 传统引擎</Option>
                  <Option value={3}>默认模式</Option>
                </Select>
              </Form.Item>

              <Form.Item
                label="页面分割模式 (PSM)"
                name="psm"
                tooltip="页面分割模式，影响文本区域检测"
              >
                <Select>
                  <Option value={3}>自动页面分割（默认）</Option>
                  <Option value={6}>统一文本块</Option>
                  <Option value={7}>单行文本</Option>
                  <Option value={8}>单词</Option>
                  <Option value={11}>稀疏文本</Option>
                </Select>
              </Form.Item>

              <Form.Item label="DeepSeek服务地址" name="deepseekEndpoint">
                <Input placeholder="http://localhost:8000" />
              </Form.Item>

              <Form.Item label="DeepSeek提示词" name="deepseekPrompt">
                <Input placeholder="<image>\nFree OCR." />
              </Form.Item>

              <Form.Item
                label="置信度阈值"
                name="confidenceThreshold"
                tooltip="低于此阈值的识别结果将被标记为低置信度"
              >
                <InputNumber
                  min={0}
                  max={100}
                  step={1}
                  formatter={(value) => `${value}%`}
                  parser={(value) => parseInt(value?.replace('%', '') || '0') as any}
                />
              </Form.Item>

              <Form.Item
                label="输出格式"
                name="outputFormat"
              >
                <Select>
                  <Option value="text">纯文本</Option>
                  <Option value="markdown">Markdown</Option>
                  <Option value="html">HTML格式</Option>
                </Select>
              </Form.Item>

              <Form.Item
                label="图像预处理"
                name="preprocessing"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>

              <Form.Item
                label="自动保存"
                name="autoSave"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title="界面设置" bordered={false}>
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSave}
              initialValues={settings}
            >
              <Form.Item
                label="主题"
                name="theme"
              >
                <Select>
                  <Option value="light">浅色</Option>
                  <Option value="dark">深色</Option>
                  <Option value="auto">自动</Option>
                </Select>
              </Form.Item>

              <Form.Item
                label="字体大小"
                name="fontSize"
              >
                <InputNumber
                  min={12}
                  max={24}
                  step={1}
                  formatter={(value) => `${value}px`}
                  parser={(value) => parseInt(value?.replace('px', '') || '14') as any}
                />
              </Form.Item>


            </Form>
          </Card>
        </Col>
      </Row>

      <Divider />

      <Row>
        <Col span={24}>
          <Card>
            <Space>
              <Button type="primary" onClick={() => form.submit()}>
                保存设置
              </Button>
              <Button onClick={handleReset}>
                重置为默认值
              </Button>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default SettingsPage;
