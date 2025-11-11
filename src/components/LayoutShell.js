import React from 'react';
import { Layout, Typography } from 'antd';

const { Header, Content } = Layout;
const { Title } = Typography;

export default function LayoutShell({ children }) {
    return (
        <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
            <Header style={{ background: '#001529', padding: '0 24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', height: '100%' }}>
                    <Title level={4} style={{ color: '#fff', margin: 0 }}>
                        Places For Google Map Test
                    </Title>
                </div>
            </Header>

            <Content style={{ padding: '24px', display: 'flex', justifyContent: 'center' }}>
                <div style={{ width: '100%', maxWidth: 1100 }}>{children}</div>
            </Content>
        </Layout>
    );
}