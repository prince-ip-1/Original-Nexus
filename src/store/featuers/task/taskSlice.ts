import { createSlice } from "@reduxjs/toolkit";
import { taskApi } from "./taskApi";


interface task {id:string, uid: string}

type State = {
    tasks : task[] | null;
    isLoading: boolean;
    error: string | null;
}


const initialState: State = {
    tasks: null,
    isLoading: false,
    error: null,
}

const taskSlice = createSlice({
    name: "tasks",
    initialState,
    reducers : {
        
    },

    extraReducers: (builder) => {
        builder.addMatcher(taskApi.endpoints.tasks.matchFulfilled, (state, action)=> {
            const tasks = action.payload as task[];
            state.tasks = tasks.map((t) => ({ id: t.id, uid: t.uid }));
        })
        .addMatcher(taskApi.endpoints.addTask.matchFulfilled, (state, action)=>{
            // state.tasks!.push(action.payload as Task);
            const task = action.payload as task;
            state.tasks!.push({id: task.id, uid: task.uid});
        })
        .addMatcher(taskApi.endpoints.deleteTask.matchFulfilled, (state, action)=>{
            // state.tasks!.push(action.payload as Task);
            const task = action.payload as task;
            const deleteItem = state.tasks?.findIndex(item=>item.id === task.id) as number;
            if (deleteItem !== -1) state.tasks?.splice(deleteItem, 1);
        })
    },
})

// export const { /*** moveTask, updateTask, addTask, removeTask */ } = taskSlice.actions;
// export const { addTask } = taskSlice.actions;
export default taskSlice.reducer;