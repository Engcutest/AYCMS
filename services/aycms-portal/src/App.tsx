import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { SiteLayout } from './components/SiteLayout';
import { OverviewPage } from './pages/OverviewPage';
import { RegisterPage } from './pages/RegisterPage';
import { PaymentStatusPage } from './pages/PaymentStatusPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ChangePasswordPage } from './pages/ChangePasswordPage';

export function App() {
  return (
    <FluentProvider theme={webLightTheme}>
      <BrowserRouter>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route path="/" element={<OverviewPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/payment/status" element={<PaymentStatusPage />} />
            <Route path="/attendee/login" element={<LoginPage />} />
            <Route path="/attendee/dashboard" element={<DashboardPage />} />
            <Route path="/attendee/password/change" element={<ChangePasswordPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </FluentProvider>
  );
}
