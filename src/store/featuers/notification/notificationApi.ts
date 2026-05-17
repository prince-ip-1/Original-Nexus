import { axiosBaseQuery } from "@/api/api";
import type { Notification } from "@/lib/types";
import { createApi } from "@reduxjs/toolkit/query/react";

export const notificationApi = createApi({
    reducerPath: "notificationApi/apiCall",
    baseQuery: axiosBaseQuery(),
    tagTypes: ["members", "notifications"],
    endpoints: (builder) => ({

        getMember: builder.query({
            query: (uid: string) => ({ url: `/teamMembers?uid=${uid}`, method: "GET" }),
            providesTags: (result) => result ? result.map((n: { id: string }) => ({ type: "members", id: n.id })) : [],
        }),

        notifications: builder.query({
            query: (uid: string) => ({ url: `/notifications?uid=${uid}`, method: "GET" }),
            providesTags: (result) =>
                result
                    ? result.map((n: { id: string }) => ({ type: "notifications", id: n.id }))
                    : [],
        }),

        markRead: builder.mutation({
            queryFn: async (notificationData, _api, _extraOptions, baseQuery) => {
                const data = {
                    id: notificationData.id,
                    read: true
                }

                try {
                    const res = await baseQuery({ url: `/notifications/${notificationData.id}`, method: "PATCH", data });
                    return res;
                } catch (err: unknown) {
                    const errorMsg = err instanceof Error ? err.message : 'Something went wrong!!';
                    return { error: { status: 500, data: errorMsg } };
                }
            },

            onQueryStarted: async (notificationData, { dispatch, queryFulfilled }) => {
                const patchResult = dispatch(
                    notificationApi.util.updateQueryData('notifications', notificationData.uid, (draft) => {
                        const notification = draft.find((n: { id: string }) => n.id === notificationData.id);
                        if (notification) notification.read = true;
                    })
                );

                try {
                    await queryFulfilled;
                } catch {
                    patchResult.undo();
                }
            },

            invalidatesTags: ['notifications'], // triggers refetch if needed
        }),


        markAllRead: builder.mutation({
            queryFn: async ({ notifications }, _api, _extraOptions, baseQuery) => {
                try {
                    await Promise.all(
                        notifications.map((item: { id: string }) =>
                            baseQuery({ url: `/notifications/${item.id}`, method: "PATCH", data: { read: true } })
                        )
                    );
                    return { data: undefined };
                } catch (err: unknown) {
                    const errorMsg = err instanceof Error ? err.message : 'Something went wrong!!';
                    return { error: { status: 500, data: errorMsg } };
                }
            },

            invalidatesTags: ['notifications'],

            onQueryStarted: async ({ uid, notifications }: { uid: string, notifications: Notification[] }, { dispatch, queryFulfilled }) => {
                const patchResult = dispatch(
                    notificationApi.util.updateQueryData('notifications', uid, (draft: Notification[]) => {
                        draft.forEach((n) => {
                            if (notifications.some((item: { id: string }) => item.id === n?.id)) n.read = true;
                        });
                    })
                );

                try {
                    await queryFulfilled;
                } catch {
                    patchResult.undo();
                }
            },
        }),
    })
})

export const { useGetMemberQuery, useNotificationsQuery, useMarkReadMutation, useMarkAllReadMutation } = notificationApi;