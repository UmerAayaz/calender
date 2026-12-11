import { App as AntdApp, Button, ConfigProvider } from 'antd';
import CalendarsPage from './pages/calendars/CalendarsPage';
import { resetMockData } from './pages/calendars/calendarsApi';

export default function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#dc2626',
          colorLink: '#dc2626',
        },
      }}
    >
      <AntdApp>
        <CalendarsPage userId={1} />

        {/* Testing aid — bottom-right reset button */}
        <Button
          size="small"
          style={{
            position: 'fixed',
            right: 16,
            bottom: 16,
            zIndex: 1000,
            opacity: 0.75,
          }}
          onClick={resetMockData}
        >
          Reset mock data
        </Button>
      </AntdApp>
    </ConfigProvider>
  );
}