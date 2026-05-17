import type { Analytic } from "@/lib/types";
import { createSlice } from "@reduxjs/toolkit";

type State = {
    analytics: Analytic[];
    isLoading: boolean;
    error: string | null;
}

const initialState: State = {
    analytics: [],
    isLoading: false,
    error: null,
}


const analyticsSlice = createSlice({
    name: "analytics",
    initialState,
    reducers: { 

     },
})


export default analyticsSlice.reducer;