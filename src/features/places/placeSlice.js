import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as placeService from './placeService';

// load initial set
export const loadPlaces = createAsyncThunk('places/loadAll', async (_, thunkAPI) => {
    try {
        return await placeService.fetchPlaces();
    } catch (err) {
        return thunkAPI.rejectWithValue(String(err));
    }
});

// search using internal mock service (used when user enters free text)
export const searchPlaces = createAsyncThunk('places/search', async (query, thunkAPI) => {
    try {
        // if Google is available, component will fetch details; this thunk is fallback-friendly
        return await placeService.searchPlaces(query);
    } catch (err) {
        return thunkAPI.rejectWithValue(String(err));
    }
});

// fetch place details from Google Places API when available, fallback to mock by id or name
export const fetchPlaceDetails = createAsyncThunk('places/fetchDetails', async (predictionOrId, thunkAPI) => {
    try {
        // If `predictionOrId` is an object with placeId, try Google
        if (typeof window !== 'undefined' && window.google && predictionOrId?.place_id) {
            const service = new window.google.maps.places.PlacesService(document.createElement('div'));
            const placeId = predictionOrId.place_id;
            return await new Promise((resolve, reject) => {
                service.getDetails({ placeId, fields: ['name', 'geometry', 'formatted_address', 'place_id'] }, (place, status) => {
                    if (status === window.google.maps.places.PlacesServiceStatus.OK && place) {
                        const result = {
                            id: place.place_id,
                            name: place.name,
                            address: place.formatted_address,
                            location: place.geometry?.location ? { lat: place.geometry.location.lat(), lng: place.geometry.location.lng() } : null,
                        };
                        resolve([result]);
                    } else {
                        // fallback to mock search by text if available
                        placeService.searchPlaces(predictionOrId?.description || predictionOrId?.text || '').then((r) => resolve(r)).catch(reject);
                    }
                });
            });
        } else {
            // fallback: try to find in mock data
            if (predictionOrId?.place_id) {
                const id = predictionOrId.place_id;
                const p = await placeService.fetchPlaceById(id);
                return p ? [p] : await placeService.searchPlaces(predictionOrId?.description || '');
            }
            // otherwise treat as query
            return await placeService.searchPlaces(predictionOrId || '');
        }
    } catch (err) {
        return thunkAPI.rejectWithValue(String(err));
    }
});

const initialState = {
    query: '',
    places: [],
    history: [], // array of { query, time, resultsCount }
    isLoading: false,
    isError: false,
    message: '',
};

const placesSlice = createSlice({
    name: 'places',
    initialState,
    reducers: {
        reset: () => initialState,
        saveQuery: (state, action) => {
            state.query = action.payload;
        },
    },
    extraReducers: (builder) => {
        const setPending = (state) => {
            state.isLoading = true;
            state.isError = false;
            state.message = '';
        };
        const setRejected = (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.message = action.payload || action.error?.message || '';
        };

        builder
            .addCase(loadPlaces.pending, setPending)
            .addCase(loadPlaces.fulfilled, (state, action) => {
                state.isLoading = false;
                state.places = action.payload || [];
            })
            .addCase(loadPlaces.rejected, setRejected)

            .addCase(searchPlaces.pending, setPending)
            .addCase(searchPlaces.fulfilled, (state, action) => {
                state.isLoading = false;
                state.places = action.payload || [];
                state.history.unshift({ query: state.query || '', time: Date.now(), resultsCount: (action.payload || []).length });
                if (state.history.length > 10) state.history.pop();
            })
            .addCase(searchPlaces.rejected, setRejected)

            .addCase(fetchPlaceDetails.pending, setPending)
            .addCase(fetchPlaceDetails.fulfilled, (state, action) => {
                state.isLoading = false;
                state.places = action.payload || [];
                state.history.unshift({ query: state.query || '', time: Date.now(), resultsCount: (action.payload || []).length });
                if (state.history.length > 10) state.history.pop();
            })
            .addCase(fetchPlaceDetails.rejected, setRejected);
    },
});
export const { reset, saveQuery } = placesSlice.actions;
export default placesSlice.reducer;