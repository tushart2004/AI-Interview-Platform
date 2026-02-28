import React, { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { uploadResume } from '../../redux/authSlice';
import { FiUpload, FiCheckCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ResumeUploader = ({ currentResume }) => {
  const dispatch = useDispatch();

  const handleDrop = useCallback(
    async (e) => {
      e.preventDefault();
      const file = e.dataTransfer?.files?.[0] || e.target?.files?.[0];
      if (!file) return;

      const allowed = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
      if (!allowed.includes(file.type)) {
        toast.error('Only PDF, DOCX, or TXT files are accepted');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File must be under 5MB');
        return;
      }

      const formData = new FormData();
      formData.append('resume', file);

      try {
        await dispatch(uploadResume(formData)).unwrap();
        toast.success('Resume uploaded successfully!');
      } catch (err) {
        toast.error(typeof err === 'string' ? err : err?.message || 'Upload failed');
      }
    },
    [dispatch]
  );

  return (
    <div className="bg-gray-800 rounded-xl p-6">
      <h3 className="text-white font-semibold mb-4">Resume</h3>

      {currentResume && (
        <div className="flex items-center gap-3 bg-green-900/20 border border-green-700 rounded-lg p-3 mb-4">
          <FiCheckCircle className="text-green-400 w-5 h-5" />
          <div>
            <p className="text-sm text-green-300">Resume uploaded</p>
            <p className="text-xs text-gray-500">
              AI will use this to generate personalized questions
            </p>
          </div>
        </div>
      )}

      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 transition-colors"
      >
        <input
          type="file"
          accept=".pdf,.doc,.docx,.txt"
          onChange={handleDrop}
          className="hidden"
          id="resume-upload"
        />
        <label htmlFor="resume-upload" className="cursor-pointer">
          <FiUpload className="w-8 h-8 text-gray-500 mx-auto mb-3" />
          <p className="text-sm text-gray-400">
            Drag & drop your resume or{' '}
            <span className="text-blue-400">browse</span>
          </p>
          <p className="text-xs text-gray-600 mt-1">PDF, DOCX, or TXT (max 5MB)</p>
        </label>
      </div>
    </div>
  );
};

export default ResumeUploader;
