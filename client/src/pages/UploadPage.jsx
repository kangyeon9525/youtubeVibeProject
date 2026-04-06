import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { uploadToCloudinary, getVideoThumbnails } from '../utils/cloudinary';

const CATEGORIES = ['음악', '게임', '교육', '엔터테인먼트', '스포츠', '기타'];

const UploadPage = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const reuploadInputRef = useRef(null);

  // Step: 'select' → 'uploading' → 'details'
  const [step, setStep] = useState('select');

  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  // Returned from server after prepare (file only, NO DB record)
  const [preparedData, setPreparedData] = useState(null);
  const [selectedThumbnail, setSelectedThumbnail] = useState(0);

  // Metadata
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('기타');
  const [visibility, setVisibility] = useState('public');
  const [tags, setTags] = useState('');
  const [saving, setSaving] = useState(false);
  const [reuploading, setReuploading] = useState(false);
  const [reuploadProgress, setReuploadProgress] = useState(0);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const validateFile = (f) => {
    const allowed = ['video/mp4', 'video/webm', 'video/avi', 'video/x-msvideo'];
    if (!allowed.includes(f.type)) {
      setError('mp4, webm, avi 형식만 업로드 가능합니다.');
      return false;
    }
    if (f.size > 500 * 1024 * 1024) {
      setError('파일 크기는 500MB 이하여야 합니다.');
      return false;
    }
    return true;
  };

  // Upload file directly to Cloudinary (bypasses server 4.5MB limit)
  const uploadFile = useCallback(async (selectedFile) => {
    setFile(selectedFile);
    setTitle(selectedFile.name.replace(/\.[^/.]+$/, ''));
    setError('');
    setStep('uploading');
    setProgress(0);

    try {
      const data = await uploadToCloudinary(selectedFile, 'video', setProgress);

      const thumbnails = getVideoThumbnails(data.public_id);

      setPreparedData({
        filename: data.public_id,
        videoUrl: data.secure_url,
        thumbnails,
        duration: data.duration || 0,
        fileSize: data.bytes || selectedFile.size,
      });
      setSelectedThumbnail(0);
      setStep('details');
      toast.success('파일 업로드 완료! 세부 정보를 입력하고 게시하세요.');
    } catch (err) {
      toast.error('업로드에 실패했습니다.');
      setStep('select');
      setFile(null);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && validateFile(droppedFile)) {
      uploadFile(droppedFile);
    }
  }, [uploadFile]);

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && validateFile(selectedFile)) {
      uploadFile(selectedFile);
    }
  };

  // Re-upload (replace file, no DB)
  const handleReupload = async (e) => {
    const newFile = e.target.files?.[0];
    if (!newFile || !validateFile(newFile)) return;

    setReuploading(true);
    setReuploadProgress(0);

    try {
      const data = await uploadToCloudinary(newFile, 'video', setReuploadProgress);

      const thumbnails = getVideoThumbnails(data.public_id);

      setFile(newFile);
      setPreparedData({
        filename: data.public_id,
        videoUrl: data.secure_url,
        thumbnails,
        duration: data.duration || 0,
        fileSize: data.bytes || newFile.size,
      });
      setSelectedThumbnail(0);
      toast.success('영상이 교체되었습니다. 썸네일을 다시 선택하세요.');
    } catch (err) {
      toast.error('재업로드에 실패했습니다.');
    } finally {
      setReuploading(false);
      if (reuploadInputRef.current) reuploadInputRef.current.value = '';
    }
  };

  // Publish — creates DB record
  const handlePublish = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('제목을 입력해주세요.');
      return;
    }
    if (!preparedData) {
      setError('업로드된 파일이 없습니다.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const body = {
        videoUrl: preparedData.videoUrl,
        filename: preparedData.filename,
        thumbnails: preparedData.thumbnails,
        thumbnailUrl: preparedData.thumbnails?.[selectedThumbnail] || '',
        duration: preparedData.duration,
        fileSize: preparedData.fileSize,
        title: title.trim(),
        description,
        category,
        visibility,
        tags,
      };

      const res = await api.post('/videos', body);
      toast.success('영상이 게시되었습니다!');
      navigate(`/watch/${res.data._id}`);
    } catch (err) {
      const msg = err.response?.data?.message || '게시에 실패했습니다.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const formatSize = (bytes) => {
    if (bytes >= 1073741824) return `${(bytes / 1073741824).toFixed(1)} GB`;
    if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(1)} MB`;
    return `${(bytes / 1024).toFixed(1)} KB`;
  };

  // ─── Step 1: File select ───
  if (step === 'select') {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-yt-text mb-6">영상 업로드</h1>

        <motion.div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          animate={dragActive ? { borderColor: '#ff0000', scale: 1.01 } : { borderColor: '#3a3a3a', scale: 1 }}
          transition={{ duration: 0.2 }}
          className="border-2 border-dashed rounded-xl p-16 text-center cursor-pointer hover:border-yt-text-secondary transition-colors"
          onClick={() => fileInputRef.current?.click()}
        >
          <motion.div
            animate={dragActive ? { y: -5 } : { y: 0 }}
            transition={{ repeat: dragActive ? Infinity : 0, repeatType: 'reverse', duration: 0.6 }}
          >
            <svg className="w-16 h-16 mx-auto mb-4 fill-yt-text-secondary" viewBox="0 0 24 24">
              <path d="M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z" />
            </svg>
          </motion.div>
          <p className="text-yt-text mb-2">드래그 앤 드롭으로 파일을 업로드하세요</p>
          <p className="text-sm text-yt-text-secondary mb-4">mp4, webm, avi · 최대 500MB</p>
          <button
            type="button"
            className="px-5 py-2.5 bg-yt-red text-white rounded-lg hover:bg-yt-red-hover transition-colors cursor-pointer border-none font-medium"
          >
            파일 선택
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/mp4,video/webm,video/avi"
            onChange={handleFileSelect}
            className="hidden"
          />
        </motion.div>

        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-red-500 text-sm mt-4"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // ─── Step 1.5: Uploading ───
  if (step === 'uploading') {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-yt-text mb-6">영상 업로드</h1>

        <div className="bg-yt-card rounded-xl p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 border-4 border-yt-border border-t-yt-red rounded-full animate-spin" />
          <p className="text-yt-text font-medium mb-1">영상을 업로드하고 있습니다...</p>
          <p className="text-sm text-yt-text-secondary mb-4">{file?.name}</p>

          <div className="max-w-md mx-auto">
            <div className="w-full bg-yt-hover rounded-full h-2.5 overflow-hidden">
              <motion.div
                className="h-full bg-yt-red rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
            <div className="flex justify-between mt-2 text-xs text-yt-text-secondary">
              <span>{formatSize(file?.size || 0)}</span>
              <span>{progress}%</span>
            </div>
          </div>

          {progress === 100 && (
            <p className="text-sm text-yt-text-secondary mt-4">썸네일 생성 중...</p>
          )}
        </div>
      </div>
    );
  }

  // ─── Step 2: Details + Thumbnail selection ───
  const thumbnails = preparedData?.thumbnails || [];

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 15 }}
          className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0"
        >
          <svg className="w-5 h-5 fill-white" viewBox="0 0 24 24">
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
          </svg>
        </motion.div>
        <div>
          <h1 className="text-xl font-bold text-yt-text">파일 업로드 완료</h1>
          <p className="text-sm text-yt-text-secondary">세부 정보를 입력하고 게시하세요. 게시하기 전까지 영상은 저장되지 않습니다.</p>
        </div>
      </div>

      <form onSubmit={handlePublish} className="space-y-6">
        {/* Thumbnail selection */}
        {thumbnails.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <label className="block text-sm font-medium text-yt-text mb-3">썸네일 선택</label>
            <div className="grid grid-cols-3 gap-3">
              {thumbnails.map((thumb, i) => (
                <motion.button
                  key={thumb}
                  type="button"
                  onClick={() => setSelectedThumbnail(i)}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className={`relative aspect-video rounded-xl overflow-hidden cursor-pointer border-3 transition-colors ${
                    selectedThumbnail === i
                      ? 'border-[#3ea6ff] shadow-lg shadow-[#3ea6ff33]'
                      : 'border-transparent hover:border-yt-text-secondary'
                  }`}
                >
                  <img src={thumb} alt={`썸네일 ${i + 1}`} className="w-full h-full object-cover" />
                  {selectedThumbnail === i && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="absolute inset-0 bg-[#3ea6ff]/15 flex items-center justify-center"
                    >
                      <div className="w-7 h-7 bg-[#3ea6ff] rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                        </svg>
                      </div>
                    </motion.div>
                  )}
                  <span className="absolute bottom-1.5 left-1.5 text-[10px] bg-black/70 text-white px-1.5 py-0.5 rounded">
                    {i === 0 ? '25%' : i === 1 ? '50%' : '75%'}
                  </span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {/* File info + reupload */}
        <div className="bg-yt-card rounded-xl p-4">
          <div className="flex items-center gap-3">
            <svg className="w-8 h-8 fill-green-500 flex-shrink-0" viewBox="0 0 24 24">
              <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
            </svg>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-yt-text truncate">{file?.name}</p>
              <p className="text-xs text-yt-text-secondary">{formatSize(file?.size || 0)} · 업로드 완료</p>
            </div>
            <button
              type="button"
              onClick={() => reuploadInputRef.current?.click()}
              disabled={reuploading}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-yt-text-secondary border border-yt-border rounded-full hover:bg-yt-hover hover:text-yt-text cursor-pointer bg-transparent transition-colors disabled:opacity-50 flex-shrink-0"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                <path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z" />
              </svg>
              영상 교체
            </button>
            <input
              ref={reuploadInputRef}
              type="file"
              accept="video/mp4,video/webm,video/avi"
              onChange={handleReupload}
              className="hidden"
            />
          </div>

          <AnimatePresence>
            {reuploading && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-3">
                  <div className="w-full bg-yt-hover rounded-full h-2 overflow-hidden">
                    <motion.div
                      className="h-full bg-[#3ea6ff] rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${reuploadProgress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <p className="text-xs text-yt-text-secondary mt-1 text-right">
                    {reuploadProgress === 100 ? '썸네일 재생성 중...' : `영상 교체 중... ${reuploadProgress}%`}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Metadata form */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm text-yt-text-secondary mb-1">제목 *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
              className="w-full bg-yt-input border border-yt-border rounded-lg px-3 py-2 text-yt-text text-sm focus:outline-none focus:border-[#3ea6ff]"
              placeholder="영상 제목을 입력하세요"
            />
            <p className="text-xs text-yt-text-secondary mt-1 text-right">{title.length}/100</p>
          </div>

          <div>
            <label className="block text-sm text-yt-text-secondary mb-1">설명</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={5000}
              rows={4}
              className="w-full bg-yt-input border border-yt-border rounded-lg px-3 py-2 text-yt-text text-sm focus:outline-none focus:border-[#3ea6ff] resize-none"
              placeholder="영상에 대한 설명을 입력하세요"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-yt-text-secondary mb-1">카테고리</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-yt-input border border-yt-border rounded-lg px-3 py-2 text-yt-text text-sm focus:outline-none focus:border-[#3ea6ff]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-yt-text-secondary mb-1">공개 범위</label>
              <div className="flex gap-4 pt-1.5">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="visibility" value="public" checked={visibility === 'public'} onChange={(e) => setVisibility(e.target.value)} className="accent-yt-red" />
                  <span className="text-sm text-yt-text">공개</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="visibility" value="private" checked={visibility === 'private'} onChange={(e) => setVisibility(e.target.value)} className="accent-yt-red" />
                  <span className="text-sm text-yt-text">비공개</span>
                </label>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm text-yt-text-secondary mb-1">태그</label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full bg-yt-input border border-yt-border rounded-lg px-3 py-2 text-yt-text text-sm focus:outline-none focus:border-[#3ea6ff]"
              placeholder="쉼표로 구분 (예: 음악, 브이로그, 일상)"
            />
          </div>

          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-red-500 text-sm"
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 bg-[#3ea6ff] text-yt-bg rounded-lg font-medium hover:bg-[#65b8ff] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed border-none"
            >
              {saving ? '게시 중...' : '게시'}
            </button>
          </div>
        </motion.div>
      </form>
    </div>
  );
};

export default UploadPage;
