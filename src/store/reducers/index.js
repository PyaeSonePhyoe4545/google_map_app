// import {combineReducers} from "@reduxjs/toolkit";
// import {loadPlaces} from "../../features/places/placeSlice";
// const reducers = combineReducers({
//     loadPlaces,
// });
// export default reducers;

import { combineReducers } from '@reduxjs/toolkit';
import placesReducer from '../../features/places/placeSlice';

const rootReducer = combineReducers({
    places: placesReducer,
});

export default rootReducer;