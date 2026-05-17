import { axiosBaseQuery } from "@/api/api";
import { createApi } from "@reduxjs/toolkit/query/react";

export const taskApi = createApi({
    reducerPath: "taskApi/apiCall",
    baseQuery: axiosBaseQuery(),
    tagTypes: ["tasks"],
    endpoints: (builder) => ({
        tasks: builder.query({
            query: (uid: string) => ({ url: `/tasks?uid=${uid}`, method: "GET" })
        }),

        addTask: builder.mutation({
            queryFn: async (formData, _api, _extraOptions, baseQuery) => {
                const now = new Date().toISOString();
                const data = {
                    ...formData,
                    id: `t${Date.now()}`,
                    createdAt: now,
                    updatedAt: now,
                }

                try {
                    const res = await baseQuery({ url: "/tasks", method: "POST", data })
                    return res;
                } catch (err: unknown) {
                    const errorMsg = err instanceof Error ? err.message : 'Something went wrong!!';
                    return { error: { status: 500, data: errorMsg } };
                }
            },

            invalidatesTags: ["tasks"],

            onQueryStarted: async (formData, { dispatch, queryFulfilled }) => {
                const tempId = `t${Date.now()}`;
                const patchResult = dispatch(
                    taskApi.util.updateQueryData("tasks", formData.uid, (draft) => {
                        draft.unshift({ id: tempId, ...formData });
                    })
                )

                try {
                    const { data: returnedTask } = await queryFulfilled;
                    dispatch(
                        taskApi.util.updateQueryData("tasks", formData.uid, (draft) => {
                            const index = draft.findIndex((t: { id: string }) => t.id === tempId);
                            if (index !== -1) draft[index] = returnedTask;
                        })
                    );
                } catch {
                    patchResult.undo();
                }
            },
        }),

        updateTask: (builder).mutation({
            queryFn: async (formData, _api, _extraOptions, baseQuery) => {
                const data = {
                    ...formData,
                    updatedAt: new Date().toISOString(),
                }

                try {
                    const res = await baseQuery({
                        url: `/tasks/${formData.id}`,
                        method: 'PATCH',
                        data
                    })
                    return res;
                } catch (err: unknown) {
                    const errorMsg = err instanceof Error ? err.message : 'Something went wrong!!';
                    return { error: { status: 500, data: errorMsg } };
                }
            },

            invalidatesTags: ["tasks"],

            onQueryStarted: async (formData, { dispatch, queryFulfilled }) => {

                const patchResult = dispatch(
                    taskApi.util.updateQueryData("tasks", formData.uid, (draft) => {
                        const taskId = draft.findIndex((item: { id: string, uid: string }) => item.id === formData.id);
                        if (taskId !== -1) draft[taskId] = { ...draft[taskId], ...formData }
                    })
                )

                try {
                    await queryFulfilled;
                } catch {
                    patchResult.undo()
                }
            }
        }),

        moveTask: builder.mutation({
            queryFn: async (formData, _api, _extraOptions, baseQuery) => {


                const data = {
                    status: formData.status,
                    updatedAt: new Date().toISOString(),
                }

                try {
                    const res = await baseQuery({
                        url: `/tasks/${formData.id}`,
                        method: "Patch",
                        data,
                    })
                    return res;
                } catch (err: unknown) {
                    const errorMsg = err instanceof Error ? err.message : 'Something went wrong!!';
                    return { error: { status: 500, data: errorMsg } };
                }
            },

            invalidatesTags: ["tasks"],

            onQueryStarted: async (formData, { dispatch, queryFulfilled }) => {


                const patchResult = dispatch(
                    taskApi.util.updateQueryData("tasks", formData.uid, (draft) => {
                        const taskId = draft.findIndex((item: { id: string, uid: string }) => item.id === formData.id);
                        if (taskId !== -1) draft[taskId] = { ...draft[taskId], ...formData }
                    })
                )


                try {
                    await queryFulfilled;
                } catch {
                    patchResult.undo()
                }
            }
        }),

        deleteTask: builder.mutation({
            query: (data) => ({ url: `/tasks/${data.id}`, method: 'DELETE' }),

            invalidatesTags: ["tasks"],

            onQueryStarted: async (data, { dispatch, queryFulfilled }) => {
                const patchResult = dispatch(
                    taskApi.util.updateQueryData("tasks", data.uid, (draft) => {
                        const deleteIndex = draft.findIndex((item: { id: string }) => item.id === data.id);
                        if (deleteIndex !== -1) draft.splice(deleteIndex, 1);
                    })
                );

                try {
                    await queryFulfilled;
                } catch {
                    patchResult.undo();
                }
            }

        })
    })
})

export const { useTasksQuery, useAddTaskMutation, useUpdateTaskMutation, useMoveTaskMutation, useDeleteTaskMutation } = taskApi;