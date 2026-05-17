import { axiosBaseQuery } from "@/api/api";
import type { Analytic } from "@/lib/types";
import { createApi } from "@reduxjs/toolkit/query/react";


export const analyticsApi = createApi({
    reducerPath: "analytics/apiCall",
    tagTypes: ["analytics"],
    baseQuery: axiosBaseQuery(),
    endpoints: (builder) =>( {
        getAnalytics: builder.query<Analytic[], string>({
            query: (uid) => ({
                url: `/analytics?uid=${uid}`,
                method: "GET",
            }),
            providesTags:["analytics"]
        }),
        
        dailyStatus: builder.query({
            query: (uid) => ({url: `/analytics?uid=${uid}`, method: "GET"}),
            providesTags:["analytics"]
        }),
    })

})

export const { useGetAnalyticsQuery, useDailyStatusQuery } = analyticsApi;