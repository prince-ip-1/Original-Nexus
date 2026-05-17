import { axiosBaseQuery } from "@/api/api"
import type { AuthSession, loginForm, loginResponse, User } from "@/lib/types";
import { createApi } from "@reduxjs/toolkit/query/react"


export const authApi = createApi({
    reducerPath: "api",
    tagTypes: ["analytics"],
    baseQuery: axiosBaseQuery(),
    endpoints: (builder) => ({
        userRegister: builder.mutation({
            queryFn: async (formData, _api, _extraOptions, baseQuery) => {
                const { first_name, last_name, email, role, password } = formData;

                const existingResult = await baseQuery({ url: `/users?email=${email}`, method: "GET" });
                if ('error' in existingResult) return { error: existingResult.error };

                const existingUsers = existingResult.data as User[];
                if (existingUsers.length > 0) return { error: { status: 400, message: 'An account with this email already exists' } };


                try {

                    const newUserResult = await baseQuery({
                        url: "/users", method: "POST", data: {
                            id: `u${Date.now()}`,
                            first_name,
                            last_name,
                            email,
                            role,
                            password,
                            createdAt: new Date().toISOString(),
                        }
                    });

                    if ('error' in newUserResult) return { error: newUserResult.error };

                    const newUser = newUserResult.data as User;

                    const session: AuthSession = {
                        id: newUser.id,
                        first_name: newUser.first_name,
                        last_name: newUser.last_name,
                        email: newUser.email,
                        role: newUser.role,
                    };

                    return { data: session };


                } catch (err: unknown) {
                    const errorMsg = err instanceof Error ? err.message : 'Something went wrong!!';
                    return { error: { status: 500, data: errorMsg } };
                }

            },

        }),

        userLogin: builder.mutation({
            queryFn: async (formData: loginForm, _api, _extraOptions, baseQuery) => {

                try {
                    const res = await baseQuery({ url: `users?email=${formData.email}`, method: 'GET' })

                    const loginData = res.data as loginResponse[];

                    if ('error' in loginData) return { error: loginData.error };

                    if (loginData.length === 0) return { error: { status: 400, message: 'Invalid Credentials' } };


                    if (loginData[0].password !== formData.password) return { error: { status: 400, message: 'Invalid Credentials' } };

                    const session: AuthSession = { id: loginData[0].id, first_name: loginData[0].first_name, last_name: loginData[0].last_name, email: loginData[0].email, role: loginData[0].role }
                    return { data: session };
                } catch (err: unknown) {
                    const errorMsg = err instanceof Error ? err.message : 'Something went wrong!!';
                    return { error: { status: 500, data: errorMsg } };
                }

            },
        }),

    }),
})


export const { useUserRegisterMutation, useUserLoginMutation } = authApi;