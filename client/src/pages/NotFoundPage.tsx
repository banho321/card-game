import React from 'react';

const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <div className="text-center">
        <div className="text-7xl">🕳️</div>
        <h1 className="text-3xl font-bold mt-4">404 - Không tìm thấy trang</h1>
        <p className="text-gray-600 mt-2">Trang bạn truy cập không tồn tại.</p>
        <a href="/" className="inline-block mt-4 px-4 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700">Về trang chính</a>
      </div>
    </div>
  );
};

export default NotFoundPage;
