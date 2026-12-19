import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
    name: "user",
    initialState: {
        userData: null,
        city: null,
        state: null,
        address: null,
        locationStatus: "idle"
    },
    reducers: {
        setUserData: (state, action) => {
            state.userData=action.payload
        },
        setCity: (state, action) => {
            state.city=action.payload
        },
        setState: (state, action) => {
            state.state = action.payload
        },
        setAddress: (state, action) => {
            state.address = action.payload
        },
        setLocationStatus: (state, action) => {
            state.locationStatus = action.payload
        }
    }

})

export const { setUserData,setCity,setState,setAddress,setLocationStatus } = userSlice.actions
export default userSlice.reducer
