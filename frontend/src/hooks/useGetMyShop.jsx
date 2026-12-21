import { useEffect } from 'react'
import axios from 'axios'
import { serverUrl } from '../App'
import { useDispatch, useSelector } from 'react-redux'
import { setMyShopData } from '../redux/ownerSlice'
function useGetMyShop() {
    const dispatch = useDispatch()
    const { userData } = useSelector(state => state.user)

    useEffect(() => {
        const role = userData?.role?.toString().toLowerCase()
        if (!userData || (role !== 'owner' && role !== 'admin')) {
            dispatch(setMyShopData(null))
            return
        }

        const fetchShop = async () => {
            try {
                const result = await axios.get(`${serverUrl}/api/shop/get-my`,
                    { withCredentials: true })
                dispatch(setMyShopData(result.data))
            } catch (error) {
                console.error("Could not load the owner's shop:", error)
            }
        }
        fetchShop()
    }, [dispatch, userData])
}

export default useGetMyShop
