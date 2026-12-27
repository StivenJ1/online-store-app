import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import { checkoutReducer, type CheckoutState } from '../features/checkout/checkoutSlice';
import { productsReducer } from '../features/products/productsSlice';

export const createStore = (checkout?: CheckoutState) =>
    configureStore({
        reducer: { products: productsReducer, checkout: checkoutReducer },
        preloadedState: checkout && { checkout },
    });

export type AppStore = ReturnType<typeof createStore>;
export type RootState = ReturnType<AppStore['getState']>;

export const useAppDispatch = useDispatch.withTypes<AppStore['dispatch']>();
export const useAppSelector = useSelector.withTypes<RootState>();