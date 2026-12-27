import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiGet } from '../../shared/api';
import type { Product } from './products.interface';

interface ProductsState {
    items: Product[];
    status: 'idle' | 'loading' | 'ready' | 'failed';
}

const initialState: ProductsState = { items: [], status: 'idle' };

export const fetchProducts = createAsyncThunk('products/fetch', () =>
    apiGet<Product[]>('/v1/products'),
);

const productsSlice = createSlice({
    name: 'products',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchProducts.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchProducts.fulfilled, (state, action) => {
                state.status = 'ready';
                state.items = action.payload;
            })
            .addCase(fetchProducts.rejected, (state) => {
                state.status = 'failed';
            });
    },
});

export const productsReducer = productsSlice.reducer;