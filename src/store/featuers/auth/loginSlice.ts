import { clearSession, getSession, saveSession } from "@/lib/session";
import { createSlice } from "@reduxjs/toolkit";
import type { AuthSession } from "@/lib/types";


type State = {
    session: AuthSession | null,
    isLoading: boolean,
    error: string,
}

const KEY = "SESSION_KEY";

const initialState: State = {
    session: getSession(KEY) || null,
    isLoading: false,
    error: "",
}

const loginSlice = createSlice({
    name: "users",
    initialState,
    reducers: {
        login: (state, action) => {
            state.session = action.payload
            saveSession(KEY, state.session);
        },
        logout: (state)=>{
            state.session = null
            clearSession(KEY);
        },
    },
    
});

export const { login, logout } = loginSlice.actions;

export default loginSlice.reducer;