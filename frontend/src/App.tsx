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
        <Route path="/articles/:slug" element={<ArticleReadPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Reporter Studio & News Card Studio */}
        <Route path="/reporter" element={<ReporterDashboardPage />} />
        <Route path="/reporter/dashboard" element={<ReporterDashboardPage />} />
        <Route path="/editor/new" element={<ArticleEditorPage />} />
        <Route path="/editor/:id" element={<ArticleEditorPage />} />
        <Route path="/reporter/editor" element={<ArticleEditorPage />} />
        <Route path="/reporter/editor/:id" element={<ArticleEditorPage />} />

        {/* Editor Command Desk & Verification */}
        <Route path="/editor" element={<EditorQueuePage />} />
        <Route path="/editor/queue" element={<EditorQueuePage />} />

        {/* Admin Governance */}
        <Route path="/admin/users" element={<AdminUsersPage />} />

        {/* Catch-all redirect to Home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default App;
