// import {configureStore} from "@reduxjs/toolkit";
// import reducers from "./reducers";
//
// const store = configureStore({
//     reducer: reducers,
//     // middleware: getDefaultMiddleware => getDefaultMiddleware(),
// });
//
// const { dispatch } = store;
//
// export { store, dispatch };


import { configureStore } from '@reduxjs/toolkit';
import rootReducer from './reducers';

export const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware(),
});
