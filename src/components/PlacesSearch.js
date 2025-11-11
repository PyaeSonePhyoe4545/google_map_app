import React, { useEffect, useState, useRef } from 'react';
import { AutoComplete, Input,  Space, List } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { searchPlaces, fetchPlaceDetails, saveQuery, loadPlaces } from '../features/places/placeSlice';

export default function PlacesSearch() {
    const dispatch = useDispatch();
    const { places, history } = useSelector((s) => s.places || {});
    const [options, setOptions] = useState([]);
    const [value, setValue] = useState('');
    const acServiceRef = useRef(null);

    useEffect(() => {
        dispatch(loadPlaces());
    }, [dispatch]);

    const fetchPredictions = (text) => {
        setValue(text);
        dispatch(saveQuery(text));
        if (!text) {
            setOptions([]);
            return;
        }

        if (typeof window !== 'undefined' && window.google) {
            if (!acServiceRef.current) acServiceRef.current = new window.google.maps.places.AutocompleteService();
            acServiceRef.current.getPlacePredictions({ input: text, types: ['establishment', 'geocode'] }, (predictions, status) => {
                if (status === window.google.maps.places.PlacesServiceStatus.OK && predictions) {
                    setOptions(predictions.map((p) => ({ value: p.description, label: p.description, raw: p })));
                } else {
                    setOptions([]);
                }
            });
        } else {
            // fallback using mock search
            import('../features/places/placeService').then((svc) => {
                svc.searchPlaces(text).then((r) => {
                    setOptions(r.map((p) => ({ value: p.name, label: p.name, raw: { mockId: p.id } })));
                });
            });
        }
    };

    const onSelect = (_value, option) => {
        const raw = option?.raw;
        if (raw?.place_id) {
            dispatch(fetchPlaceDetails(raw));
        } else if (raw?.mockId) {
            dispatch(fetchPlaceDetails({ place_id: raw.mockId }));
        } else {
            // fallback to search by text
            dispatch(searchPlaces(_value));
        }
    };

    const onSearch = (text) => {
        if (!text.trim()) {
            dispatch(saveQuery(''));
            dispatch(loadPlaces());
            return;
        }
        if (typeof window !== 'undefined' && window.google) {
            if (!acServiceRef.current) acServiceRef.current = new window.google.maps.places.AutocompleteService();
            acServiceRef.current.getPlacePredictions({ input: text }, (predictions, status) => {
                if (status === window.google.maps.places.PlacesServiceStatus.OK && predictions && predictions[0]) {
                    dispatch(fetchPlaceDetails(predictions[0]));
                } else {
                    dispatch(searchPlaces(text));
                }
            });
        } else {
            dispatch(searchPlaces(text));
        }
    };

    return (
        <div style={{ marginBottom: 12 }}>
            <Space style={{ width: '100%' }} direction="vertical">
                <AutoComplete
                    options={options}
                    style={{ width: '100%' }}
                    onSelect={onSelect}
                    onSearch={fetchPredictions}
                    value={value}
                    onChange={setValue}
                    placeholder="Search places..."
                >
                    <Input.Search enterButton="Search" size="large" onSearch={onSearch} />
                </AutoComplete>

                <List
                    size="small"
                    header={<div>Recent Searches</div>}
                    bordered
                    dataSource={history.slice(0, 5).map((h) => `${new Date(h.time).toLocaleTimeString()} — ${h.query} (${h.resultsCount})`)}
                    renderItem={(item) => <List.Item>{item}</List.Item>}
                />
            </Space>
        </div>
    );
}