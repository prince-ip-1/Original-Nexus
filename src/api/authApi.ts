import type { AuthSession, Notification, registerForm, User } from "@/lib/types";
import { api } from "./api";


export const userRegister = async (formData: registerForm): Promise<AuthSession> => {
    const { first_name, last_name, email, role, password} = formData;

    const { data: existing } = await api.get<User[]>(`/users?email=${email}`);
    if (existing.length > 0) throw new Error('An account with this email already exists');


    try {
         const { data: newUser } = await api.post<User>("/users", {
            id: `u${Date.now()}`,
            first_name,
            last_name,
            email,
            role,
            password,
            createdAt: new Date().toISOString(),
        });

        const session: AuthSession = { id: newUser.id, first_name: newUser.first_name, last_name: newUser.last_name, email: newUser.email, role: newUser.role };

        return session;

     } catch (err: unknown) {
        if(err instanceof Error) {
            return { error: err.message }
        }
        return { error: "Something went wrong!!." }
    }
   
}


export const getAnalytics = async (uid: string) => {
    const res = await api.get(`/analytics?uid=${uid}`)
    return {data: res.data}
}


// export const getNotifications = async (uid: string): Promise<Notification[]> => {
//     const { data } = await api.get<Notification[]>(`/notifications?uid=${uid}`);
//     return data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
// }



export const markRead = async (id: string): Promise<Notification> => {
    const { data } = await api.patch<Notification>(`/notifications/${id}`, { read: true });
    return data;
}

export const markAllRead = async (notifications: Notification[]): Promise<void> => {
    await Promise.all(
      notifications.filter(n => !n.read).map(n => markRead(n.id))
    );
}