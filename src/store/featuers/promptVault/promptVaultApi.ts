import { axiosBaseQuery } from "@/api/api";
import type { Prompt } from "@/lib/types";
import { createApi } from "@reduxjs/toolkit/query/react";

export const promptVaultApi = createApi({
    reducerPath: "prompts/apiCall",
    baseQuery: axiosBaseQuery(),
    tagTypes: ["prompts"],
    endpoints: (builder) => ({

        prompts: builder.query({
            query: (uid: string) => ({ url: `/prompts?uid=${uid}`, method: "GET" }),
            providesTags: ["prompts"],
            transformResponse: (data) => (data.reverse()),
        }),

        createPrompt: builder.mutation({
            queryFn: async ({ uid, formData }, _api, _extraOptions, baseQuery) => {
                const now = new Date().toISOString();

                try {
                    const res = await baseQuery({
                        url: `/prompts`,
                        method: "POST",
                        data: {
                            ...formData,
                            id: `pr${Date.now()}`,
                            uid,
                            useCount: 0,
                            createdAt: now,
                            updatedAt: now,
                        },
                    });

                    return res;
                } catch (err: unknown) {
                    const errorMessage = err instanceof Error ? err.message : "Something went wrong!!";
                    return { error: { status: 500, data: errorMessage } };
                }
            },

            invalidatesTags: ["prompts"],

            onQueryStarted: async ({ formData, uid }, { dispatch, queryFulfilled }) => {
                const tempId = `temp-${Date.now()}`;

                // Optimistic update: add temp prompt
                const patchResult = dispatch(
                    promptVaultApi.util.updateQueryData("prompts", uid, (draft: Prompt[] = []) => {
                        draft.unshift({ id: tempId, ...formData } as Prompt);
                    })
                );

                try {
                    const { data: backendData } = await queryFulfilled;

                    // Replace temp prompt with backend response
                    dispatch(
                        promptVaultApi.util.updateQueryData("prompts", uid, (draft: Prompt[] = []) => {
                            const index = draft.findIndex((p) => p.id === tempId);
                            if (index !== -1) {
                                draft[index] = backendData as Prompt;
                            }
                        })
                    );
                } catch (err) {
                    // Rollback optimistic update
                    patchResult.undo();
                    console.error("Optimistic update failed:", err);
                }
            },
        }),


        promptToggleFavorite: builder.mutation({
            queryFn: async ({ id, current }, _api, _extraOptions, baseQuery) => {
                try {
                    const res = await baseQuery({
                        url: `/prompts/${id}`, method: "PATCH", data: {
                            id,
                            favorite: !current
                        }
                    })
                    return res
                } catch (err: unknown) {
                    const errorMsg = err instanceof Error ? err.message : 'Something went wrong!!';
                    return { error: { status: 500, data: errorMsg } };
                }
            },
            invalidatesTags: ["prompts"],
            onQueryStarted: async ({ id, uid, current }, { dispatch, queryFulfilled }) => {
                const patchresult = dispatch(
                    promptVaultApi.util.updateQueryData('prompts', uid, (draft) => {
                        const prompt = draft.find((item: { id: string }) => item.id === id);
                        if (prompt) prompt.favorite = !current;
                    })
                )

                try {
                    await queryFulfilled;
                } catch {
                    patchresult.undo();
                }
            }
        }),

        promptUse: builder.mutation({
            queryFn: async ({ id, currentCount }, _api, _extraOptions, baseQuery) => {
                try {
                    const res = await baseQuery({
                        url: `/prompts/${id}`, method: "PATCH", data: {
                            id,
                            useCount: currentCount + 1,
                            updatedAt: new Date().toISOString(),
                        }
                    });

                    return res;
                } catch (err: unknown) {
                    const errorMessage = err instanceof Error ? err.message : "Something went wrong!!";
                    return { error: { status: 500, data: errorMessage } }
                }
            },

            invalidatesTags: ["prompts"],

            onQueryStarted: async ({ id, uid, currentCount }, { dispatch, queryFulfilled }) => {
                const patchResult = dispatch(
                    promptVaultApi.util.updateQueryData("prompts", uid, (draft) => {
                        const findPrompt = draft.find((item: { id: string }) => item.id === id);
                        if (findPrompt !== -1) findPrompt.useCount = currentCount + 1;
                    })
                );

                try {
                    await queryFulfilled;
                } catch {
                    patchResult.undo();
                }
            }
        }),

        deletePrompt: builder.mutation({
            queryFn: async ({ id }, _api, _extraOptions, baseQuery) => {
                try {
                    const res = await baseQuery({ url: `/prompts/${id}`, method: "DELETE" })
                    return res;
                } catch (err: unknown) {
                    const errorMessage = err instanceof Error ? err.message : "Something went wrong!!";
                    return { error: { status: 500, data: errorMessage } }
                }
            },

            invalidatesTags: ["prompts"],

            onQueryStarted: async ({ id, uid }, { dispatch, queryFulfilled }) => {
                const patchResult = dispatch(
                    promptVaultApi.util.updateQueryData("prompts", uid, (draft) => {
                        const deleteIndex = draft.findIndex((item: { id: string }) => item.id == id);
                        if (deleteIndex) draft.splice(deleteIndex, 1);
                    })
                );

                try {
                    await queryFulfilled;
                } catch {
                    patchResult.undo();
                }
            }

        }),
    }),
});


export const { usePromptsQuery, useCreatePromptMutation, usePromptToggleFavoriteMutation, usePromptUseMutation, useDeletePromptMutation } = promptVaultApi;