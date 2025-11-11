import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Input, Button, List, Empty, Spin, Space } from 'antd';
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { loadPlaces, searchPlaces, reset, saveQuery } from '../../features/places/placeSlice';
import MapView from '../../components/MapView';

const { Search } = Input;

export default function PlacesPage() {
    const dispatch = useDispatch();
    const { places = [], isLoading = false, isError = false, message = '', query = '' } = useSelector((s) => s.places || {});
    const [value, setValue] = useState(query || '');

    useEffect(() => {
        dispatch(loadPlaces());
    }, [dispatch]);

    const doSearch = (q) => {
        const trimmed = (q || '').trim();
        dispatch(saveQuery(trimmed));
        setValue(trimmed);
        if (!trimmed) {
            dispatch(reset());
            return;
        }
        dispatch(searchPlaces(trimmed));
    };

    return (
        <Card bordered={false} style={{ borderRadius: 8, boxShadow: '0 6px 18px rgba(0,0,0,0.08)' }}>
            <Row gutter={[16, 16]}>
                <Col xs={24}>
                    <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                        <Search
                            placeholder="Search places (name, address, description)"
                            enterButton={<Button type="primary" icon={<SearchOutlined />}>Search</Button>}
                            size="large"
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            onSearch={doSearch}
                            style={{ flex: 1, marginRight: 12 }}
                        />
                        <Button
                            icon={<ReloadOutlined />}
                            onClick={() => {
                                setValue('');
                                dispatch(reset());
                                dispatch(loadPlaces());
                            }}
                            size="large"
                        >
                            Reset
                        </Button>
                    </Space>
                </Col>

                <Col xs={24} lg={14}>
                    <Card bodyStyle={{ padding: 12 }}>
                        <div style={{ marginBottom: 12 }}>
                            <strong>Map</strong>
                        </div>
                        <div style={{ borderRadius: 8, overflow: 'hidden', background: '#fff' }}>
                            <MapView places={places} />
                        </div>
                    </Card>
                </Col>

                <Col xs={24} lg={10}>
                    <Card bodyStyle={{ padding: 12 }}>
                        <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <strong>Results</strong>
                            <span style={{ color: '#888' }}>{isLoading ? 'Loading…' : `${places.length} found`}</span>
                        </div>

                        {isLoading ? (
                            <div style={{ display: 'flex', justifyContent: 'center', padding: 24 }}>
                                <Spin />
                            </div>
                        ) : isError ? (
                            <div style={{ padding: 12, color: 'red' }}>Error: {message}</div>
                        ) : places.length === 0 ? (
                            <Empty description="No places" />
                        ) : (
                            <List
                                itemLayout="horizontal"
                                dataSource={places}
                                renderItem={(p) => (
                                    <List.Item style={{ padding: '12px 8px' }}>
                                        <List.Item.Meta
                                            title={<div style={{ fontWeight: 600 }}>{p.name}</div>}
                                            description={<div style={{ color: '#666' }}>{p.address || p.formatted_address || p.description}</div>}
                                        />
                                        <div style={{ color: '#999', fontSize: 12 }}>{p.location ? `${p.location.lat.toFixed(3)}, ${p.location.lng.toFixed(3)}` : ''}</div>
                                    </List.Item>
                                )}
                            />
                        )}
                    </Card>
                </Col>
            </Row>
        </Card>
    );
}