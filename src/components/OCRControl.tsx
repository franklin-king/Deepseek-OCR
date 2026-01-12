import React, { useCallback } from 'react';
import { Card, Button, Select, Slider, Switch, Space, Tag, message, Input } from 'antd';
import { PlayCircleOutlined, StopOutlined, SettingOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store';
import { startRecognition, stopRecognition, setOptions, setResult, setError } from '@/store/slices/ocrSlice';
import { setContent, setOriginalContent } from '@/store/slices/editorSlice';
import { OCRService } from '@/services/ocrService';
import { deepseekRecognize } from '@/services';
import { OCROptions } from '@/types';

const { Option } = Select;

const OCRControl: React.FC = () => {
  const dispatch = useDispatch();
  const { isRecognizing, progress, options } = useSelector((state: RootState) => state.ocr);
  const { currentFile } = useSelector((state: RootState) => state.files);
  const { defaultLanguage, preprocessing, confidenceThreshold, deepseekEndpoint, deepseekPrompt } = useSelector((state: RootState) => state.settings);

  const handleStartRecognition = useCallback(async () => {
    if (!currentFile || !currentFile.file) {
      message.warning('请先上传文件');
      return;
    }

    try {
      dispatch(startRecognition());
      
      let result;
      if (options.engine === 'deepseek') {
        if (!deepseekEndpoint) {
          throw new Error('未配置DeepSeek-OCR服务地址');
        }
        result = await deepseekRecognize(currentFile.file as File, {
          ...options,
          language: options.language.length > 0 ? options.language : defaultLanguage,
        }, deepseekEndpoint, deepseekPrompt || options.prompt || '<image>\nFree OCR.');
      } else {
        const svc = new OCRService();
        result = await svc.recognize(currentFile.file as File, {
          ...options,
          language: options.language.length > 0 ? options.language : defaultLanguage,
        });
      }

      if (result) {
        dispatch(setResult(result));
        dispatch(setContent(result.text));
        dispatch(setOriginalContent(result.text));
        message.success('OCR识别完成！');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '识别失败';
      dispatch(setError(errorMessage));
      message.error(`识别失败: ${errorMessage}`);
    }
  }, [dispatch, currentFile, options, defaultLanguage]);

  const handleStopRecognition = useCallback(() => {
    dispatch(stopRecognition());
    message.info('识别已取消');
  }, [dispatch]);

  const handleLanguageChange = useCallback((languages: string[]) => {
    dispatch(setOptions({ language: languages }));
  }, [dispatch]);

  const handleOEMChange = useCallback((oem: number) => {
    dispatch(setOptions({ oem }));
  }, [dispatch]);

  const handlePSMChange = useCallback((psm: number) => {
    dispatch(setOptions({ psm }));
  }, [dispatch]);

  const languageOptions = [
    { value: 'chi_sim', label: '简体中文' },
    { value: 'chi_tra', label: '繁体中文' },
    { value: 'eng', label: '英文' },
    { value: 'jpn', label: '日文' },
    { value: 'kor', label: '韩文' },
    { value: 'fra', label: '法文' },
    { value: 'deu', label: '德文' },
    { value: 'spa', label: '西班牙文' },
  ];

  const oemOptions = [
    { value: 0, label: 'OCR引擎0 - 仅Tesseract' },
    { value: 1, label: 'OCR引擎1 - 神经网络LSTM' },
    { value: 2, label: 'OCR引擎2 - Tesseract + LSTM' },
    { value: 3, label: 'OCR引擎3 - 默认' },
  ];

  const psmOptions = [
    { value: 3, label: 'PSM 3 - 自动页面分割' },
    { value: 6, label: 'PSM 6 - 统一文本块' },
    { value: 8, label: 'PSM 8 - 单词识别' },
    { value: 11, label: 'PSM 11 - 稀疏文本' },
    { value: 12, label: 'PSM 12 - 原始文本' },
  ];

  return (
    <Card
      title={
        <Space>
          <SettingOutlined />
          <span>OCR识别控制</span>
        </Space>
      }
      style={{ marginBottom: 16 }}
    >
      <Space direction="vertical" style={{ width: '100%' }} size="large">
        {/* 主要控制按钮 */}
        <div style={{ textAlign: 'center' }}>
          {isRecognizing ? (
            <Button
              type="primary"
              danger
              size="large"
              icon={<StopOutlined />}
              onClick={handleStopRecognition}
              loading={isRecognizing}
            >
              停止识别
            </Button>
          ) : (
            <Button
              type="primary"
              size="large"
              icon={<PlayCircleOutlined />}
              onClick={handleStartRecognition}
              disabled={!currentFile}
            >
              开始识别
            </Button>
          )}
        </div>

        {/* 识别设置 */}
        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          <div>
            <label style={{ display: 'block', marginBottom: 8 }}>识别语言：</label>
            <Select
              mode="multiple"
              style={{ width: '100%' }}
              placeholder="选择识别语言"
              value={options.language}
              onChange={handleLanguageChange}
              options={languageOptions}
              tagRender={(props) => (
                <Tag color="blue" closable={props.closable} onClose={props.onClose}>
                  {props.label}
                </Tag>
              )}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: 8 }}>识别引擎：</label>
            <Select
              style={{ width: '100%' }}
              value={options.engine}
              onChange={(val) => dispatch(setOptions({ engine: val as any }))}
              options={[
                { value: 'tesseract', label: 'Tesseract.js' },
                { value: 'deepseek', label: 'DeepSeek-OCR(远程)' },
              ]}
            />
          </div>

          {options.engine !== 'deepseek' && (
          <div>
            <label style={{ display: 'block', marginBottom: 8 }}>OCR引擎模式：</label>
            <Select
              style={{ width: '100%' }}
              value={options.oem}
              onChange={handleOEMChange}
              options={oemOptions}
            />
          </div>
          )}

          {options.engine !== 'deepseek' && (
          <div>
            <label style={{ display: 'block', marginBottom: 8 }}>页面分割模式：</label>
            <Select
              style={{ width: '100%' }}
              value={options.psm}
              onChange={handlePSMChange}
              options={psmOptions}
            />
          </div>
          )}

          {options.engine === 'deepseek' && (
            <div>
              <label style={{ display: 'block', marginBottom: 8 }}>DeepSeek提示词：</label>
              <Input
                placeholder={'<image>\\nFree OCR.'}
                value={options.prompt || deepseekPrompt}
                onChange={(e) => dispatch(setOptions({ prompt: e.target.value }))}
              />
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>图像预处理：</span>
            <Switch
              checked={preprocessing}
              onChange={(checked) => {
                // This would be handled by settings slice in a real app
                console.log('Preprocessing:', checked);
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: 8 }}>
              置信度阈值：{confidenceThreshold}%
            </label>
            <Slider
              min={0}
              max={100}
              value={confidenceThreshold}
              onChange={(value) => {
                // This would be handled by settings slice in a real app
                console.log('Confidence threshold:', value);
              }}
              marks={{
                0: '0%',
                50: '50%',
                100: '100%',
              }}
            />
          </div>
        </Space>

        {/* 文件状态 */}
        {currentFile && (
          <div style={{ padding: 12, backgroundColor: '#f6ffed', borderRadius: 6, border: '1px solid #b7eb8f' }}>
            <Space>
              <span>当前文件：</span>
              <Tag color="green">{currentFile.name}</Tag>
              <span style={{ fontSize: 12, color: '#666' }}>
                ({(currentFile.size / 1024 / 1024).toFixed(2)} MB)
              </span>
            </Space>
          </div>
        )}

        {!currentFile && (
          <div style={{ padding: 12, backgroundColor: '#fffbe6', borderRadius: 6, border: '1px solid #ffe58f' }}>
            <span style={{ color: '#fa8c16' }}>请先上传文件再进行OCR识别</span>
          </div>
        )}
      </Space>
    </Card>
  );
};

export default OCRControl;
