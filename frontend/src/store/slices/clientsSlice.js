import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getClients } from '../../services/api';

export const fetchClients = createAsyncThunk(
  'clients/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getClients();
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || 'Failed to fetch clients');
    }
  }
);

const clientsSlice = createSlice({
  name: 'clients',
  initialState: {
    list: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchClients.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchClients.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchClients.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default clientsSlice.reducer;
