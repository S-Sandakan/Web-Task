import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  getSalesOrders,
  getSalesOrderById,
  createSalesOrder,
  updateSalesOrder,
} from '../../services/api';

export const fetchOrders = createAsyncThunk(
  'salesOrders/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getSalesOrders();
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || 'Failed to fetch orders');
    }
  }
);

export const fetchOrderById = createAsyncThunk(
  'salesOrders/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await getSalesOrderById(id);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || 'Failed to fetch order');
    }
  }
);

export const addOrder = createAsyncThunk(
  'salesOrders/create',
  async (orderData, { rejectWithValue }) => {
    try {
      const response = await createSalesOrder(orderData);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || 'Failed to create order');
    }
  }
);

export const editOrder = createAsyncThunk(
  'salesOrders/update',
  async ({ id, orderData }, { rejectWithValue }) => {
    try {
      const response = await updateSalesOrder(id, orderData);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || 'Failed to update order');
    }
  }
);

const salesOrdersSlice = createSlice({
  name: 'salesOrders',
  initialState: {
    list: [],
    currentOrder: null,
    loading: false,
    saving: false,
    error: null,
    saveError: null,
  },
  reducers: {
    clearCurrentOrder: (state) => {
      state.currentOrder = null;
    },
    clearErrors: (state) => {
      state.error = null;
      state.saveError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch by ID
      .addCase(fetchOrderById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload;
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create
      .addCase(addOrder.pending, (state) => {
        state.saving = true;
        state.saveError = null;
      })
      .addCase(addOrder.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(addOrder.rejected, (state, action) => {
        state.saving = false;
        state.saveError = action.payload;
      })
      // Update
      .addCase(editOrder.pending, (state) => {
        state.saving = true;
        state.saveError = null;
      })
      .addCase(editOrder.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(editOrder.rejected, (state, action) => {
        state.saving = false;
        state.saveError = action.payload;
      });
  },
});

export const { clearCurrentOrder, clearErrors } = salesOrdersSlice.actions;
export default salesOrdersSlice.reducer;
