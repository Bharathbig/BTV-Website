import * as React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { HomePage } from '@/pages/HomePage';
import { ArticleReadPage } from '@/pages/ArticleReadPage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { ReporterDashboardPage } from '@/pages/ReporterDashboardPage';
import { ArticleEditorPage } from '@/pages/ArticleEditorPage';
import { EditorQueuePage } from '@/pages/EditorQueuePage';
import { AdminUsersPage } from '@/pages/AdminUsersPage';

export function App() {
  return (
    <Layout>
      <Routes>
        {/* Public Reader Portal */}
        <Route path="/" element={<HomePage />} />
        <Route path="/article/:slug" element={<ArticleReadPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Reporter Studio */}
        <Route path="/reporter" element={<ReporterDashboardPage />} />
        <Route path="/reporter/editor" element={<ArticleEditorPage />} />
        <Route path="/reporter/editor/:id" element={<ArticleEditorPage />} />

        {/* Editor Command Desk */}
        <Route path="/editor" element={<EditorQueuePage />} />

        {/* Admin Management */}
        <Route path="/admin/users" element={<AdminUsersPage />} />

        {/* Catch-all redirect to Home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default App;
