import { configureStore } from "@reduxjs/toolkit";
// import sessionReducer from "@/store/featuers/session/sessionSlice"
import loginReducer from "@/store/featuers/auth/loginSlice"
import analyticsReducer from "@/store/featuers/analytics/analyticsSlice"
import { authApi } from "@/store/featuers/auth/authApi";
import { analyticsApi } from "@/store/featuers/analytics/analyticsApi";
import { taskApi } from "@/store/featuers/task/taskApi";
import taskReducer from "@/store/featuers/task/taskSlice";
import { notificationApi } from "@/store/featuers/notification/notificationApi";
import { promptVaultApi } from "./featuers/promptVault/promptVaultApi";

export const store = configureStore({
    reducer:{
        userDetail: loginReducer,
        analytics: analyticsReducer,
        tasks: taskReducer,
        [authApi.reducerPath]: authApi.reducer,
        [analyticsApi.reducerPath]: analyticsApi.reducer,
        [taskApi.reducerPath]: taskApi.reducer,
        [notificationApi.reducerPath]: notificationApi.reducer,
        [promptVaultApi.reducerPath]: promptVaultApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(authApi.middleware, analyticsApi.middleware, taskApi.middleware, notificationApi.middleware, promptVaultApi.middleware),

})

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;