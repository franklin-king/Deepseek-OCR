import React, { useCallback, useState } from 'react';
import { Card, Input, Button, Space, Slider, message, Tooltip, Popconfirm } from 'antd';
import {
  CopyOutlined,
  SaveOutlined,
  UndoOutlined,
  RedoOutlined,
  SearchOutlined,
  ClearOutlined,
  FontSizeOutlined,
} from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store';
import {
  setContent,
  setFontSize,
  setFindText,
  setReplaceText,
  findMatches,
  findNext,
  findPrevious,
  replaceCurrent,
  replaceAll,
  clearFindReplace,
} from '@/store/slices/editorSlice';

const { TextArea } = Input;

const TextEditor: React.FC = () => {
  const dispatch = useDispatch();
  const { content, originalContent, isModified, fontSize, findText, replaceText, currentMatch, totalMatches } =
    useSelector((state: RootState) => state.editor);
  const { result } = useSelector((state: RootState) => state.ocr);

  const [showFindReplace, setShowFindReplace] = useState(false);

  const handleContentChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      dispatch(setContent(e.target.value));
    },
    [dispatch]
  );

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(content);
      message.success('文本已复制到剪贴板');
    } catch (error) {
      message.error('复制失败，请手动复制');
    }
  }, [content]);

  const handleSave = useCallback(async () => {
    try {
      if (window.electronAPI) {
        const filePath = await window.electronAPI.showSaveDialog({
          title: '保存识别结果',
          defaultPath: `ocr_result_${Date.now()}.txt`,
          filters: [
            { name: 'Text Files', extensions: ['txt'] },
            { name: 'All Files', extensions: ['*'] },
          ],
        });

        if (filePath) {
          await window.electronAPI.saveFile(filePath, content);
          message.success('文件保存成功');
        }
      } else {
        // Fallback for web environment
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ocr_result_${Date.now()}.txt`;
        a.click();
        URL.revokeObjectURL(url);
        message.success('文件下载成功');
      }
    } catch (error) {
      message.error('保存失败');
      console.error('Save error:', error);
    }
  }, [content]);

  const handleUndo = useCallback(() => {
    if (result?.text) {
      dispatch(setContent(result.text));
    }
  }, [dispatch, result]);

  const handleFindTextChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      dispatch(setFindText(e.target.value));
      dispatch(findMatches());
    },
    [dispatch]
  );

  const handleReplaceTextChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      dispatch(setReplaceText(e.target.value));
    },
    [dispatch]
  );

  const handleFindNext = useCallback(() => {
    dispatch(findNext());
  }, [dispatch]);

  const handleFindPrevious = useCallback(() => {
    dispatch(findPrevious());
  }, [dispatch]);

  const handleReplaceCurrent = useCallback(() => {
    dispatch(replaceCurrent());
  }, [dispatch]);

  const handleReplaceAll = useCallback(() => {
    dispatch(replaceAll());
  }, [dispatch]);

  const handleClearFindReplace = useCallback(() => {
    dispatch(clearFindReplace());
  }, [dispatch]);

  const handleFontSizeChange = useCallback(
    (value: number) => {
      dispatch(setFontSize(value));
    },
    [dispatch]
  );

  const getMatchInfo = () => {
    if (!findText) return '';
    if (totalMatches === 0) return '未找到匹配';
    return `${currentMatch}/${totalMatches} 匹配`;
  };

  return (
    <Card
      title={
        <Space>
          <span>识别结果编辑</span>
          {isModified && <span style={{ color: '#f5222d', fontSize: 12 }}>(已修改)</span>}
        </Space>
      }
      extra={
        <Space>
          <Tooltip title="字体大小">
            <FontSizeOutlined />
          </Tooltip>
          <Slider
            min={12}
            max={24}
            value={fontSize}
            onChange={handleFontSizeChange}
            style={{ width: 100 }}
          />
          <span style={{ fontSize: 12, color: '#666' }}>{fontSize}px</span>
        </Space>
      }
    >
      {/* 工具栏 */}
      <div style={{ marginBottom: 16 }}>
        <Space wrap>
          <Button icon={<CopyOutlined />} onClick={handleCopy}>
            复制文本
          </Button>
          <Button icon={<SaveOutlined />} onClick={handleSave}>
            保存文件
          </Button>
          <Button icon={<UndoOutlined />} onClick={handleUndo} disabled={!result?.text}>
            重置文本
          </Button>
          <Button
            icon={<SearchOutlined />}
            onClick={() => setShowFindReplace(!showFindReplace)}
          >
            查找替换
          </Button>
          {isModified && (
            <span style={{ color: '#f5222d', fontSize: 12 }}>文本已修改，记得保存</span>
          )}
        </Space>
      </div>

      {/* 查找替换面板 */}
      {showFindReplace && (
        <Card size="small" style={{ marginBottom: 16, backgroundColor: '#fafafa' }}>
          <Space direction="vertical" style={{ width: '100%' }}>
            <Space>
              <Input
                placeholder="查找内容"
                value={findText}
                onChange={handleFindTextChange}
                style={{ width: 200 }}
                prefix={<SearchOutlined />}
              />
              <Input
                placeholder="替换为"
                value={replaceText}
                onChange={handleReplaceTextChange}
                style={{ width: 200 }}
              />
              <span style={{ fontSize: 12, color: '#666' }}>{getMatchInfo()}</span>
            </Space>
            <Space>
              <Button onClick={handleFindPrevious} disabled={!findText || totalMatches === 0}>
                上一个
              </Button>
              <Button onClick={handleFindNext} disabled={!findText || totalMatches === 0}>
                下一个
              </Button>
              <Button onClick={handleReplaceCurrent} disabled={!findText || totalMatches === 0}>
                替换
              </Button>
              <Button onClick={handleReplaceAll} disabled={!findText || totalMatches === 0}>
                全部替换
              </Button>
              <Button icon={<ClearOutlined />} onClick={handleClearFindReplace}>
                清空
              </Button>
            </Space>
          </Space>
        </Card>
      )}

      {/* 文本编辑区 */}
      <TextArea
        value={content}
        onChange={handleContentChange}
        placeholder="OCR识别结果将显示在这里..."
        style={{
          fontSize: `${fontSize}px`,
          lineHeight: 1.5,
          minHeight: 300,
          fontFamily: 'monospace',
        }}
        rows={15}
      />

      {/* 统计信息 */}
      <div style={{ marginTop: 12, fontSize: 12, color: '#666' }}>
        <Space>
          <span>字符数: {content.length}</span>
          <span>行数: {content.split('\n').length}</span>
          <span>词数: {content.trim() ? content.trim().split(/\s+/).length : 0}</span>
        </Space>
      </div>
    </Card>
  );
};

export default TextEditor;