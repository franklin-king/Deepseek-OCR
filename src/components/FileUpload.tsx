import React, { useCallback, useRef } from 'react';
import { Upload, message, Image, Button, Space, Tag } from 'antd';
import { InboxOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import type { UploadProps } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { addFile, removeFile, setCurrentFile } from '@/store/slices/filesSlice';
import { RootState } from '@/store';
import { OCRFile } from '@/types';
import { validateFile } from '@/utils/fileValidator';

const { Dragger } = Upload;

const FileUpload: React.FC = () => {
  const dispatch = useDispatch();
  const { files, currentFile } = useSelector((state: RootState) => state.files);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback(async (file: File) => {
    try {
      // Validate file
      const validation = await validateFile(file);
      if (!validation.isValid) {
        message.error(validation.error || '文件验证失败');
        return false;
      }

      // Create OCRFile object
      const ocrFile: OCRFile = {
        id: `${Date.now()}-${file.name}`,
        name: file.name,
        path: URL.createObjectURL(file),
        type: file.type.startsWith('image/') ? 'image' : 'pdf',
        size: file.size,
        uploadTime: new Date(),
        file: file,
      };

      dispatch(addFile(ocrFile));
      message.success(`文件 "${file.name}" 上传成功`);
      return false; // Prevent default upload behavior
    } catch (error) {
      message.error('文件处理失败');
      console.error('File processing error:', error);
      return false;
    }
  }, [dispatch]);

  const handleFileRemove = useCallback((fileId: string) => {
    dispatch(removeFile(fileId));
    message.success('文件已移除');
  }, [dispatch]);

  const handleFilePreview = useCallback((file: OCRFile) => {
    dispatch(setCurrentFile(file));
  }, [dispatch]);

  const uploadProps: UploadProps = {
    multiple: true,
    accept: 'image/*,.pdf',
    beforeUpload: handleFileSelect,
    showUploadList: false,
  };

  return (
    <div className="file-upload">
      <Dragger {...uploadProps} className="upload-dragger">
        <p className="ant-upload-drag-icon">
          <InboxOutlined style={{ fontSize: 48, color: '#1890ff' }} />
        </p>
        <p className="ant-upload-text">点击或拖拽文件到此处上传</p>
        <p className="ant-upload-hint">
          支持图片文件（JPG、PNG、GIF等）和PDF文件<br />
          支持多文件批量上传
        </p>
      </Dragger>

      {files.length > 0 && (
        <div className="file-list" style={{ marginTop: 16 }}>
          <h4>已上传文件 ({files.length})</h4>
          <div className="file-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12, marginTop: 12 }}>
            {files.map((file) => (
              <div
                key={file.id}
                className={`file-item ${currentFile?.id === file.id ? 'selected' : ''}`}
                style={{
                  border: '1px solid #d9d9d9',
                  borderRadius: 6,
                  padding: 12,
                  cursor: 'pointer',
                  backgroundColor: currentFile?.id === file.id ? '#e6f7ff' : '#fff',
                  transition: 'all 0.3s',
                }}
                onClick={() => handleFilePreview(file)}
              >
                <div style={{ textAlign: 'center', marginBottom: 8 }}>
                  {file.type === 'image' ? (
                    <Image
                      src={file.path}
                      alt={file.name}
                      style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 4 }}
                      preview={false}
                    />
                  ) : (
                    <div style={{ width: '100%', height: 120, backgroundColor: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 4 }}>
                      <span style={{ fontSize: 48, color: '#1890ff' }}>PDF</span>
                    </div>
                  )}
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 12, marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {file.name}
                  </div>
                  <div style={{ fontSize: 10, color: '#666', marginBottom: 8 }}>
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </div>
                  <Space size="small">
                    <Tag color={file.type === 'image' ? 'blue' : 'green'} style={{ fontSize: 10 }}>
                      {file.type === 'image' ? '图片' : 'PDF'}
                    </Tag>
                    <Button
                      size="small"
                      icon={<EyeOutlined />}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFilePreview(file);
                      }}
                    >
                      预览
                    </Button>
                    <Button
                      size="small"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFileRemove(file.id);
                      }}
                    >
                      删除
                    </Button>
                  </Space>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;